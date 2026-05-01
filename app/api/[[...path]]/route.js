import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'

const MONGO_URL = process.env.MONGO_URL
const DB_NAME = process.env.DB_NAME || 'manas_sparsh'
const ADMIN_KEY = process.env.ADMIN_KEY || 'manas2025'

let cachedClient = null
async function getDb() {
  if (cachedClient) return cachedClient.db(DB_NAME)
  const client = new MongoClient(MONGO_URL)
  await client.connect()
  cachedClient = client
  return client.db(DB_NAME)
}

function cors(res) {
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type,x-admin-key')
  return res
}

function requireAdmin(request) {
  const key = request.headers.get('x-admin-key')
  return key && key === ADMIN_KEY
}

const VALID_TAGS = ['new', 'follow-up', 'contacted', 'converted', 'closed']
const VALID_SOURCES = ['whatsapp-button', 'appointment-form', 'contact-form', 'call-button', 'direct', 'booking']

const DOCTORS_DB = [
  { id: 'tushar', name: 'Dr. Tushar Subhash Talhan', role: 'MD Neuro Psychiatrist' },
  { id: 'gayatri', name: 'Dr. Gayatri Tushar Talhan', role: 'BAMS Ayurveda' },
  { id: 'any', name: 'Any Available Doctor', role: 'First available' },
]

const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'no-show']

// Clinic schedule: Mon-Sat 2:30-5 PM & 6-8 PM. Sunday: by appointment (closed here)
function generateSlotsForDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  if (isNaN(d)) return []
  const day = d.getDay() // 0 Sun ... 6 Sat
  if (day === 0) return [] // Sunday: by appointment only
  const slots = []
  const ranges = [
    { start: [14, 30], end: [17, 0] },
    { start: [18, 0], end: [20, 0] },
  ]
  for (const r of ranges) {
    let [h, m] = r.start
    const endMins = r.end[0] * 60 + r.end[1]
    while (h * 60 + m < endMins) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
      m += 30
      if (m >= 60) { h += 1; m -= 60 }
    }
  }
  return slots
}

function formatSlot12h(slot) {
  const [h, m] = slot.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hh = ((h + 11) % 12) + 1
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`
}

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }))
}

export async function GET(request, { params }) {
  const parts = params?.path || []
  const route = parts.join('/')

  if (route === '' || route === 'health') {
    return cors(NextResponse.json({ status: 'ok', clinic: 'Manas Sparsh Clinic' }))
  }

  // GET /api/admin/verify  -- check admin key
  if (route === 'admin/verify') {
    return cors(NextResponse.json({ ok: requireAdmin(request) }))
  }

  // GET /api/leads -- admin only
  if (route === 'leads') {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const db = await getDb()
      const items = await db
        .collection('leads')
        .find({})
        .sort({ createdAt: -1 })
        .limit(500)
        .toArray()
      const cleaned = items.map(({ _id, ...rest }) => rest)
      const stats = {
        total: cleaned.length,
        new: cleaned.filter((l) => l.tag === 'new').length,
        followUp: cleaned.filter((l) => l.tag === 'follow-up').length,
        contacted: cleaned.filter((l) => l.tag === 'contacted').length,
        converted: cleaned.filter((l) => l.tag === 'converted').length,
        closed: cleaned.filter((l) => l.tag === 'closed').length,
      }
      return cors(NextResponse.json({ items: cleaned, stats }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  // Legacy /api/appointments (admin only) -- returns leads where source is appointment-form
  if (route === 'appointments') {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const db = await getDb()
      const items = await db
        .collection('leads')
        .find({ source: { $in: ['appointment-form', 'contact-form'] } })
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray()
      return cors(NextResponse.json({ items: items.map(({ _id, ...r }) => r) }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  // GET /api/doctors -- list doctors
  if (route === 'doctors') {
    return cors(NextResponse.json({ items: DOCTORS_DB }))
  }

  // GET /api/bookings/slots?date=YYYY-MM-DD&doctor=tushar|gayatri|any
  if (route === 'bookings/slots') {
    try {
      const { searchParams } = new URL(request.url)
      const date = searchParams.get('date')
      const doctor = searchParams.get('doctor') || 'any'
      if (!date) {
        return cors(NextResponse.json({ error: 'date required (YYYY-MM-DD)' }, { status: 400 }))
      }
      const all = generateSlotsForDate(date)
      if (!all.length) {
        return cors(NextResponse.json({ date, doctor, slots: [], closed: true }))
      }
      const db = await getDb()
      const query = { date, status: { $in: ['pending', 'confirmed'] } }
      if (doctor && doctor !== 'any') query.doctorId = doctor
      const booked = await db.collection('bookings').find(query).project({ slot: 1, doctorId: 1 }).toArray()
      const bookedSet = new Set(booked.map((b) => b.slot))

      // If doctor = any, a slot is unavailable only if BOTH doctors are booked
      let slots
      if (doctor === 'any') {
        const tusharBooked = new Set(booked.filter((b) => b.doctorId === 'tushar').map((b) => b.slot))
        const gayatriBooked = new Set(booked.filter((b) => b.doctorId === 'gayatri').map((b) => b.slot))
        slots = all.map((s) => ({
          time: s,
          label: formatSlot12h(s),
          available: !(tusharBooked.has(s) && gayatriBooked.has(s)),
        }))
      } else {
        slots = all.map((s) => ({
          time: s,
          label: formatSlot12h(s),
          available: !bookedSet.has(s),
        }))
      }
      return cors(NextResponse.json({ date, doctor, slots, closed: false }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  // GET /api/bookings -- admin list
  if (route === 'bookings') {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const db = await getDb()
      const items = await db
        .collection('bookings')
        .find({})
        .sort({ date: 1, slot: 1 })
        .limit(500)
        .toArray()
      const cleaned = items.map(({ _id, ...rest }) => rest)
      const today = new Date().toISOString().slice(0, 10)
      const stats = {
        total: cleaned.length,
        today: cleaned.filter((b) => b.date === today).length,
        upcoming: cleaned.filter((b) => b.date >= today && ['pending', 'confirmed'].includes(b.status)).length,
        pending: cleaned.filter((b) => b.status === 'pending').length,
        confirmed: cleaned.filter((b) => b.status === 'confirmed').length,
        completed: cleaned.filter((b) => b.status === 'completed').length,
        cancelled: cleaned.filter((b) => b.status === 'cancelled').length,
      }
      return cors(NextResponse.json({ items: cleaned, stats }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
}

export async function POST(request, { params }) {
  const parts = params?.path || []
  const route = parts.join('/')

  try {
    const body = await request.json().catch(() => ({}))

    // POST /api/bookings -- create appointment with slot check
    if (route === 'bookings') {
      const {
        name = '', phone = '', email = '', concern = '', message = '',
        doctorId = 'any', date = '', slot = '',
      } = body || {}

      if (!name.trim() || !phone.trim() || !date || !slot) {
        return cors(NextResponse.json(
          { error: 'name, phone, date and slot are required' }, { status: 400 }
        ))
      }
      if (!DOCTORS_DB.find((d) => d.id === doctorId)) {
        return cors(NextResponse.json({ error: 'Invalid doctor' }, { status: 400 }))
      }
      const allowed = generateSlotsForDate(date)
      if (!allowed.includes(slot)) {
        return cors(NextResponse.json({ error: 'Invalid or unavailable slot' }, { status: 400 }))
      }
      // Prevent past date (clinic is in IST = +05:30)
      const chosen = new Date(`${date}T${slot}:00+05:30`)
      if (isNaN(chosen) || chosen.getTime() < Date.now() - 60 * 60 * 1000) {
        return cors(NextResponse.json({ error: 'Slot is in the past' }, { status: 400 }))
      }

      const db = await getDb()

      // Double-booking check
      let chosenDoctorId = doctorId
      let chosenDoctorName = DOCTORS_DB.find((d) => d.id === doctorId).name
      if (doctorId === 'any') {
        // Pick first available doctor
        const bookedForSlot = await db.collection('bookings').find(
          { date, slot, status: { $in: ['pending', 'confirmed'] } }
        ).project({ doctorId: 1 }).toArray()
        const busy = new Set(bookedForSlot.map((b) => b.doctorId))
        const free = ['tushar', 'gayatri'].find((id) => !busy.has(id))
        if (!free) {
          return cors(NextResponse.json(
            { error: 'This slot is already booked. Please pick another.' }, { status: 409 }
          ))
        }
        chosenDoctorId = free
        chosenDoctorName = DOCTORS_DB.find((d) => d.id === free).name
      } else {
        const conflict = await db.collection('bookings').findOne(
          { date, slot, doctorId, status: { $in: ['pending', 'confirmed'] } }
        )
        if (conflict) {
          return cors(NextResponse.json(
            { error: 'This slot is already booked. Please pick another.' }, { status: 409 }
          ))
        }
      }

      const doc = {
        id: uuidv4(),
        bookingRef: 'MS' + Date.now().toString().slice(-6),
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : '',
        concern: String(concern || message || '').trim(),
        doctorId: chosenDoctorId,
        doctorName: chosenDoctorName,
        date,
        slot,
        slotLabel: formatSlot12h(slot),
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      await db.collection('bookings').insertOne(doc)

      // Also log as a lead (so dashboards stay unified)
      const existing = await db.collection('leads').findOne({ phone: doc.phone })
      await db.collection('leads').insertOne({
        id: uuidv4(),
        name: doc.name, phone: doc.phone, email: doc.email,
        service: `Appointment: ${doc.doctorName}`,
        message: doc.concern,
        preferredTime: `${doc.date} ${doc.slotLabel}`,
        tag: existing ? 'follow-up' : 'new',
        source: 'booking',
        createdAt: new Date().toISOString(),
        notes: `Booking ref: ${doc.bookingRef}`,
        linkedBookingId: doc.id,
      })

      return cors(NextResponse.json({
        success: true,
        id: doc.id,
        bookingRef: doc.bookingRef,
        doctorName: chosenDoctorName,
        date: doc.date,
        slot: doc.slot,
        slotLabel: doc.slotLabel,
        autoReply: `Thank you ${doc.name.split(' ')[0]}! Your appointment with ${chosenDoctorName} on ${doc.date} at ${doc.slotLabel} is confirmed (pending clinic confirmation). Reference: ${doc.bookingRef}.`,
      }))
    }

    // POST /api/leads -- public lead capture
    if (route === 'leads' || route === 'appointments' || route === 'contact') {
      const {
        name = '',
        phone = '',
        email = '',
        service = '',
        message = '',
        preferredTime = '',
        source: rawSource,
      } = body || {}

      if (!name.trim() || !phone.trim()) {
        return cors(
          NextResponse.json({ error: 'Name and phone are required' }, { status: 400 })
        )
      }

      const source =
        VALID_SOURCES.includes(rawSource) ? rawSource :
        route === 'leads' ? 'whatsapp-button' :
        route === 'appointments' ? 'appointment-form' :
        'contact-form'

      const db = await getDb()

      // Detect follow-up: same phone already exists
      const existing = await db.collection('leads').findOne({ phone: String(phone).trim() })
      const tag = existing ? 'follow-up' : 'new'

      const doc = {
        id: uuidv4(),
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : '',
        service: service ? String(service).trim() : '',
        message: message ? String(message).trim() : '',
        preferredTime: preferredTime ? String(preferredTime).trim() : '',
        tag,
        source,
        userAgent: request.headers.get('user-agent') || '',
        createdAt: new Date().toISOString(),
        notes: '',
      }

      await db.collection('leads').insertOne(doc)

      // If this was a repeat, also mark the previous records as follow-up
      if (existing) {
        await db.collection('leads').updateMany(
          { phone: String(phone).trim(), id: { $ne: doc.id }, tag: 'new' },
          { $set: { tag: 'follow-up' } }
        )
      }

      const autoReply = `Thanks for contacting Manas Sparsh Clinic${
        doc.name ? `, ${doc.name.split(' ')[0]}` : ''
      }! Our team has received your request and will respond shortly. For urgent concerns, call ${process.env.NEXT_PUBLIC_CLINIC_PHONE || '+91 81097 90451'}.`

      return cors(
        NextResponse.json({
          success: true,
          id: doc.id,
          tag: doc.tag,
          autoReply,
          isReturning: !!existing,
        })
      )
    }

    return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
  } catch (e) {
    return cors(NextResponse.json({ error: e.message }, { status: 500 }))
  }
}

export async function PATCH(request, { params }) {
  const parts = params?.path || []
  const route = parts.join('/')

  if (!requireAdmin(request)) {
    return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
  }

  try {
    // PATCH /api/leads/:id
    if (parts[0] === 'leads' && parts[1]) {
      const id = parts[1]
      const body = await request.json().catch(() => ({}))
      const update = {}
      if (body.tag && VALID_TAGS.includes(body.tag)) update.tag = body.tag
      if (typeof body.notes === 'string') update.notes = body.notes
      if (!Object.keys(update).length) {
        return cors(NextResponse.json({ error: 'Nothing to update' }, { status: 400 }))
      }
      update.updatedAt = new Date().toISOString()
      const db = await getDb()
      const result = await db.collection('leads').updateOne({ id }, { $set: update })
      if (!result.matchedCount) {
        return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      }
      return cors(NextResponse.json({ success: true }))
    }

    // PATCH /api/bookings/:id -- change status or reassign
    if (parts[0] === 'bookings' && parts[1]) {
      const id = parts[1]
      const body = await request.json().catch(() => ({}))
      const update = {}
      if (body.status && BOOKING_STATUSES.includes(body.status)) update.status = body.status
      if (body.doctorId && DOCTORS_DB.find((d) => d.id === body.doctorId)) {
        update.doctorId = body.doctorId
        update.doctorName = DOCTORS_DB.find((d) => d.id === body.doctorId).name
      }
      if (typeof body.notes === 'string') update.notes = body.notes
      if (!Object.keys(update).length) {
        return cors(NextResponse.json({ error: 'Nothing to update' }, { status: 400 }))
      }
      update.updatedAt = new Date().toISOString()
      const db = await getDb()
      const result = await db.collection('bookings').updateOne({ id }, { $set: update })
      if (!result.matchedCount) {
        return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      }
      return cors(NextResponse.json({ success: true }))
    }

    return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
  } catch (e) {
    return cors(NextResponse.json({ error: e.message }, { status: 500 }))
  }
}

export async function DELETE(request, { params }) {
  const parts = params?.path || []
  if (!requireAdmin(request)) {
    return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
  }
  try {
    if (parts[0] === 'leads' && parts[1]) {
      const db = await getDb()
      const r = await db.collection('leads').deleteOne({ id: parts[1] })
      if (!r.deletedCount) {
        return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      }
      return cors(NextResponse.json({ success: true }))
    }
    if (parts[0] === 'bookings' && parts[1]) {
      const db = await getDb()
      const r = await db.collection('bookings').deleteOne({ id: parts[1] })
      if (!r.deletedCount) {
        return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      }
      return cors(NextResponse.json({ success: true }))
    }
    return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
  } catch (e) {
    return cors(NextResponse.json({ error: e.message }, { status: 500 }))
  }
}
