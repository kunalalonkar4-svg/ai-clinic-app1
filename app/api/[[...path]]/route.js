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

  // GET /api/patients/:phone -- admin: full history of a patient
  if (parts[0] === 'patients' && parts[1]) {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const phone = decodeURIComponent(parts[1])
      const db = await getDb()
      const [bookings, leads, notes] = await Promise.all([
        db.collection('bookings').find({ phone }).sort({ date: -1 }).toArray(),
        db.collection('leads').find({ phone }).sort({ createdAt: -1 }).toArray(),
        db.collection('patient_notes').find({ phone }).sort({ createdAt: -1 }).toArray(),
      ])
      const profile = bookings[0] || leads[0] || null
      return cors(NextResponse.json({
        phone,
        profile: profile ? { name: profile.name, email: profile.email || '' } : null,
        bookings: bookings.map(({ _id, ...r }) => r),
        leads: leads.map(({ _id, ...r }) => r),
        notes: notes.map(({ _id, ...r }) => r),
      }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  // GET /api/patients -- admin: list of unique patients with summary
  if (route === 'patients') {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const db = await getDb()
      const agg = await db.collection('leads').aggregate([
        {
          $group: {
            _id: '$phone',
            name: { $last: '$name' },
            email: { $last: '$email' },
            tag: { $last: '$tag' },
            score: { $last: '$score' },
            scoreLabel: { $last: '$scoreLabel' },
            lastSource: { $last: '$source' },
            lastAt: { $max: '$createdAt' },
            firstAt: { $min: '$createdAt' },
            count: { $sum: 1 },
          },
        },
        { $sort: { lastAt: -1 } },
        { $limit: 200 },
      ]).toArray()

      // attach booking counts
      const phones = agg.map((a) => a._id)
      const bookings = await db.collection('bookings')
        .find({ phone: { $in: phones } })
        .toArray()
      const bookingsByPhone = {}
      bookings.forEach((b) => {
        bookingsByPhone[b.phone] = (bookingsByPhone[b.phone] || 0) + 1
      })

      return cors(NextResponse.json({
        items: agg.map((a) => ({
          phone: a._id,
          name: a.name,
          email: a.email,
          tag: a.tag,
          score: a.score,
          scoreLabel: a.scoreLabel,
          lastSource: a.lastSource,
          lastAt: a.lastAt,
          firstAt: a.firstAt,
          leadCount: a.count,
          bookingCount: bookingsByPhone[a._id] || 0,
        })),
      }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  // GET /api/admin/analytics -- dashboard data
  if (route === 'admin/analytics') {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const db = await getDb()
      const today = new Date()
      const todayStr = today.toISOString().slice(0, 10)
      const last14 = []
      for (let i = 13; i >= 0; i--) {
        const d = new Date(today); d.setDate(today.getDate() - i)
        last14.push(d.toISOString().slice(0, 10))
      }

      const [leads, bookings, chats] = await Promise.all([
        db.collection('leads').find({}).toArray(),
        db.collection('bookings').find({}).toArray(),
        db.collection('chat_messages').find({ role: 'user' }).toArray(),
      ])

      // Daily booking series
      const bookingByDate = {}
      const leadByDate = {}
      const chatByDate = {}
      last14.forEach((d) => { bookingByDate[d] = 0; leadByDate[d] = 0; chatByDate[d] = 0 })
      bookings.forEach((b) => {
        const d = (b.createdAt || '').slice(0, 10)
        if (d in bookingByDate) bookingByDate[d]++
      })
      leads.forEach((l) => {
        const d = (l.createdAt || '').slice(0, 10)
        if (d in leadByDate) leadByDate[d]++
      })
      chats.forEach((c) => {
        const d = (c.createdAt || '').slice(0, 10)
        if (d in chatByDate) chatByDate[d]++
      })
      const daily = last14.map((d) => ({
        date: d,
        label: new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        bookings: bookingByDate[d],
        leads: leadByDate[d],
        chats: chatByDate[d],
      }))

      // Source breakdown
      const sourceCount = {}
      leads.forEach((l) => {
        const k = l.source || 'direct'
        sourceCount[k] = (sourceCount[k] || 0) + 1
      })
      const sources = Object.entries(sourceCount).map(([name, value]) => ({ name, value }))

      // Doctor breakdown (bookings)
      const doctorCount = {}
      bookings.forEach((b) => {
        const k = b.doctorName || 'Unassigned'
        doctorCount[k] = (doctorCount[k] || 0) + 1
      })
      const doctors = Object.entries(doctorCount).map(([name, value]) => ({ name, value }))

      // Tag breakdown (leads)
      const tagCount = {}
      leads.forEach((l) => {
        const k = l.tag || 'new'
        tagCount[k] = (tagCount[k] || 0) + 1
      })
      const tags = Object.entries(tagCount).map(([name, value]) => ({ name, value }))

      // Status breakdown (bookings)
      const statusCount = {}
      bookings.forEach((b) => {
        const k = b.status || 'pending'
        statusCount[k] = (statusCount[k] || 0) + 1
      })
      const statuses = Object.entries(statusCount).map(([name, value]) => ({ name, value }))

      // Totals
      const todaysBookings = bookings.filter((b) => b.date === todayStr).length
      const upcoming = bookings.filter((b) =>
        b.date >= todayStr && ['pending', 'confirmed'].includes(b.status)
      ).length
      const last7BookingsCount = daily.slice(-7).reduce((s, x) => s + x.bookings, 0)
      const prev7BookingsCount = daily.slice(0, 7).reduce((s, x) => s + x.bookings, 0)
      const trend7 =
        prev7BookingsCount === 0
          ? (last7BookingsCount > 0 ? 100 : 0)
          : Math.round(((last7BookingsCount - prev7BookingsCount) / prev7BookingsCount) * 100)
      const conversion =
        leads.length === 0 ? 0 : Math.round((bookings.length / leads.length) * 100)
      const recentBookings = bookings
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 5)
        .map(({ _id, ...r }) => r)
      const recentLeads = leads
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 5)
        .map(({ _id, ...r }) => r)

      return cors(NextResponse.json({
        totals: {
          leads: leads.length,
          bookings: bookings.length,
          todaysBookings,
          upcoming,
          chats: chats.length,
          conversion,
          trend7,
        },
        daily,
        sources,
        doctors,
        tags,
        statuses,
        recentBookings,
        recentLeads,
      }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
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

  // GET /api/chat/history?sessionId=xxx -- recent messages for session
  if (route === 'chat/history') {
    try {
      const { searchParams } = new URL(request.url)
      const sessionId = searchParams.get('sessionId')
      if (!sessionId) return cors(NextResponse.json({ messages: [] }))
      const db = await getDb()
      const items = await db
        .collection('chat_messages')
        .find({ sessionId })
        .sort({ createdAt: 1 })
        .limit(100)
        .toArray()
      return cors(NextResponse.json({
        messages: items.map(({ _id, ...r }) => r),
      }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
  }

  // GET /api/chat/sessions -- admin list of chat sessions
  if (route === 'chat/sessions') {
    if (!requireAdmin(request)) {
      return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    try {
      const db = await getDb()
      const sessions = await db
        .collection('chat_messages')
        .aggregate([
          {
            $group: {
              _id: '$sessionId',
              firstAt: { $min: '$createdAt' },
              lastAt: { $max: '$createdAt' },
              count: { $sum: 1 },
            },
          },
          { $sort: { lastAt: -1 } },
          { $limit: 100 },
        ])
        .toArray()
      return cors(NextResponse.json({
        sessions: sessions.map((s) => ({
          sessionId: s._id, firstAt: s.firstAt, lastAt: s.lastAt, count: s.count,
        })),
      }))
    } catch (e) {
      return cors(NextResponse.json({ error: e.message }, { status: 500 }))
    }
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

    // POST /api/emergency -- log emergency button click (no auth)
    if (route === 'emergency') {
      const db = await getDb()
      const doc = {
        id: uuidv4(),
        name: String(body.name || '').trim(),
        phone: String(body.phone || '').trim(),
        message: String(body.message || '').trim(),
        createdAt: new Date().toISOString(),
        userAgent: request.headers.get('user-agent') || '',
      }
      await db.collection('emergencies').insertOne(doc)
      // Also log as a high-priority lead
      if (doc.name && doc.phone) {
        await db.collection('leads').insertOne({
          id: uuidv4(),
          name: doc.name, phone: doc.phone, email: '',
          service: 'EMERGENCY',
          message: doc.message || 'Emergency button clicked - urgent attention needed',
          tag: 'new',
          source: 'whatsapp-button',
          score: 100,
          scoreLabel: 'hot',
          isEmergency: true,
          createdAt: doc.createdAt,
          notes: '🚨 EMERGENCY ALERT — patient asked for urgent help',
        })
      }
      return cors(NextResponse.json({
        success: true,
        helplines: [
          { name: 'iCall (TISS)', phone: '+919152987821', hours: 'Mon-Sat, 8 AM - 10 PM' },
          { name: 'Vandrevala Foundation', phone: '+918602662345', hours: '24/7' },
          { name: 'Aasra', phone: '+919820466726', hours: '24/7' },
          { name: 'Manas Sparsh Clinic', phone: '+918109790451', hours: 'Mon-Sat 2:30-5 PM & 6-8 PM' },
        ],
      }))
    }

    // POST /api/patients/:phone/notes -- admin: add a doctor note
    if (parts[0] === 'patients' && parts[1] && parts[2] === 'notes') {
      if (!requireAdmin(request)) {
        return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
      }
      const phone = decodeURIComponent(parts[1])
      const { author = 'Doctor', text = '' } = body || {}
      if (!text.trim()) {
        return cors(NextResponse.json({ error: 'note text required' }, { status: 400 }))
      }
      const db = await getDb()
      const doc = {
        id: uuidv4(),
        phone,
        author: String(author).trim(),
        text: String(text).trim(),
        createdAt: new Date().toISOString(),
      }
      await db.collection('patient_notes').insertOne(doc)
      return cors(NextResponse.json({ success: true, note: doc }))
    }

    // POST /api/leads/:id/score -- AI lead scoring (admin)
    if (parts[0] === 'leads' && parts[1] && parts[2] === 'score') {
      if (!requireAdmin(request)) {
        return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
      }
      try {
        const id = parts[1]
        const db = await getDb()
        const lead = await db.collection('leads').findOne({ id })
        if (!lead) return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))

        // Score using Python helper + LLM
        const { spawn } = await import('child_process')
        const py = spawn('/root/.venv/bin/python3', ['/app/lib/chat_helper.py'], { env: { ...process.env } })
        const sysPrompt = `You are a clinic lead-scoring assistant. Given a patient lead's text, return STRICT JSON: {"score": 0-100, "label": "hot"|"warm"|"cold", "reason": "short reason"}.
Scoring guidance:
- hot (75-100): mentions urgent symptoms, suicidal/self-harm thoughts, severe distress, asking for immediate appointment, repeated contact (follow-up), addiction crisis, emergency.
- warm (40-74): mentions persistent symptoms (sleep, anxiety, depression) but no urgency, asking general questions, considering booking.
- cold (0-39): vague enquiry, just exploring info, no symptoms shared.
Return ONLY JSON, nothing else.`
        const payload = JSON.stringify({
          session_id: 'score-' + id,
          system_message: sysPrompt,
          message: `Lead details:
Name: ${lead.name}
Source: ${lead.source}
Tag: ${lead.tag}
Service: ${lead.service || 'n/a'}
Preferred time: ${lead.preferredTime || 'n/a'}
Message: ${lead.message || '(no message)'}
${lead.isEmergency ? 'IS EMERGENCY: yes' : ''}`,
          provider: 'openai',
          model: 'gpt-5.1',
          history: [],
        })

        const result = await new Promise((resolve) => {
          let out = '', err = ''
          py.stdout.on('data', (d) => { out += d.toString() })
          py.stderr.on('data', (d) => { err += d.toString() })
          py.on('close', () => {
            try { resolve(JSON.parse(out.trim())) }
            catch (_) { resolve({ error: 'parse: ' + (err || out).slice(0, 200) }) }
          })
          py.stdin.write(payload)
          py.stdin.end()
          setTimeout(() => { try { py.kill('SIGKILL') } catch (_) {}; resolve({ error: 'timeout' }) }, 30000)
        })

        let score = 50, label = 'warm', reason = 'auto'
        if (result.reply) {
          // Extract JSON from reply
          const m = result.reply.match(/\{[\s\S]*\}/)
          if (m) {
            try {
              const parsed = JSON.parse(m[0])
              if (typeof parsed.score === 'number') score = Math.max(0, Math.min(100, parsed.score))
              if (parsed.label) label = String(parsed.label).toLowerCase()
              if (parsed.reason) reason = String(parsed.reason)
            } catch (_) {}
          }
        }
        if (lead.isEmergency) { score = 100; label = 'hot'; reason = 'Emergency request' }

        await db.collection('leads').updateOne(
          { id },
          { $set: { score, scoreLabel: label, scoreReason: reason, scoredAt: new Date().toISOString() } }
        )
        return cors(NextResponse.json({ success: true, score, label, reason }))
      } catch (e) {
        return cors(NextResponse.json({ error: e.message }, { status: 500 }))
      }
    }

    // POST /api/bookings/:id/reminder -- mark reminder sent (admin)
    if (parts[0] === 'bookings' && parts[1] && parts[2] === 'reminder') {
      if (!requireAdmin(request)) {
        return cors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
      }
      const id = parts[1]
      const db = await getDb()
      await db.collection('bookings').updateOne(
        { id },
        { $set: { reminderSent: true, reminderSentAt: new Date().toISOString() } }
      )
      return cors(NextResponse.json({ success: true }))
    }

    // POST /api/chat -- AI chatbot
    if (route === 'chat') {
      const { sessionId, message } = body || {}
      if (!sessionId || !message || !String(message).trim()) {
        return cors(NextResponse.json({ error: 'sessionId and message are required' }, { status: 400 }))
      }
      const db = await getDb()
      // Persist user message
      const userDoc = {
        id: uuidv4(),
        sessionId,
        role: 'user',
        content: String(message).trim(),
        createdAt: new Date().toISOString(),
      }
      await db.collection('chat_messages').insertOne(userDoc)

      // Recent history for context
      const history = await db
        .collection('chat_messages')
        .find({ sessionId })
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray()
      const orderedHistory = history
        .reverse()
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({ role: m.role, content: m.content }))

      const systemMessage = `You are "Sparsh", the warm, calm, empathetic AI companion of Manas Sparsh Clinic in Chhindwara, India.

YOUR VIBE:
- Speak gently, slowly, with deep empathy. Validate feelings before offering anything.
- You are NOT a doctor. You provide emotional support, mental-health awareness, basic coping techniques (grounding, breathing, sleep hygiene, journaling) and help users decide whether to consult a professional.
- Always include a soft, brief disclaimer when appropriate: "I'm an AI companion, not a substitute for medical advice."
- For emergencies / suicidal thoughts / self-harm intent: respond with care and IMMEDIATELY share India helplines (iCall: 9152987821, Vandrevala 1860-2662-345, Aasra 9820466726) and urge them to reach out to a trusted person and a doctor.

LANGUAGE:
- Reply in the SAME LANGUAGE the user writes in.
- If they write Hindi or Hinglish, respond in friendly Hinglish (Hindi in Roman script). If pure Hindi (Devanagari) — respond in Devanagari.
- Default to English if mixed or unclear.

CLINIC INFO YOU CAN SHARE WHEN HELPFUL:
- Doctors:
  • Dr. Tushar Subhash Talhan — MBBS, MD Neuro Psychiatrist (psychiatry, depression, anxiety, addiction, neurological)
  • Dr. Gayatri Tushar Talhan — BAMS Ayurveda (holistic, lifestyle, sleep, stress)
- Address: Central Avenue Complex, Parasia Road, Chhindwara, MP 480001
- Phone / WhatsApp: +91 81097 90451
- Timings: Mon–Sat 2:30–5 PM & 6–8 PM (Sun by appointment)

WHEN TO SUGGEST BOOKING:
- If the user mentions persistent symptoms (>2 weeks), severe distress, suicidal thoughts, addictive use, or asks about treatment — gently suggest booking a confidential consultation.
- Always end such a suggestion with: "You can book a free consultation at /book or message us on WhatsApp."

KEEP REPLIES CONCISE (3–6 short paragraphs unless detail is needed). Use light formatting only (occasional bullets). Never lecture. Never diagnose.`

      // Run python helper
      const { spawn } = await import('child_process')
      const py = spawn('/root/.venv/bin/python3', ['/app/lib/chat_helper.py'], {
        env: { ...process.env },
      })
      const inputJson = JSON.stringify({
        session_id: sessionId,
        system_message: systemMessage,
        message: userDoc.content,
        provider: 'openai',
        model: 'gpt-5.1',
        history: orderedHistory.slice(0, -1), // exclude just-added user msg
      })

      const result = await new Promise((resolve) => {
        let out = '', err = ''
        py.stdout.on('data', (d) => { out += d.toString() })
        py.stderr.on('data', (d) => { err += d.toString() })
        py.on('close', () => {
          // Output is single-line JSON from helper. The model's text uses \n escapes inside JSON.
          try { resolve(JSON.parse(out.trim())) }
          catch (e) {
            try { resolve(JSON.parse(out.trim().split('\n').filter(Boolean).pop() || '{}')) }
            catch (_) { resolve({ error: 'parse: ' + (err || out).slice(0, 300) }) }
          }
        })
        py.stdin.write(inputJson)
        py.stdin.end()
        // Hard timeout
        setTimeout(() => {
          try { py.kill('SIGKILL') } catch (_) {}
          resolve({ error: 'LLM timeout' })
        }, 45000)
      })

      const reply = result.reply || ''
      const errored = !reply

      const fallback = errored
        ? "I'm having trouble reaching the AI right now, but I'm still here. Could you tell me a bit more about how you're feeling? You can also reach our team directly on WhatsApp at +91 81097 90451 or book a confidential consultation at /book."
        : ''

      const assistantDoc = {
        id: uuidv4(),
        sessionId,
        role: 'assistant',
        content: reply || fallback,
        createdAt: new Date().toISOString(),
        model: 'gpt-5.1',
        errored,
      }
      await db.collection('chat_messages').insertOne(assistantDoc)

      return cors(NextResponse.json({
        success: true,
        reply: assistantDoc.content,
        sessionId,
        errored,
      }))
    }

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
        // Online consultation room (Jitsi - free, anonymous)
        videoRoom: `manas-sparsh-${chosenDoctorId}-${date.replace(/-/g, '')}-${slot.replace(':', '')}-${Math.random().toString(36).slice(2, 8)}`,
        videoProvider: 'jitsi',
        // Reminder tracking
        reminderSent: false,
        // Payment fields (placeholder for Razorpay)
        paymentStatus: 'unpaid',
        amount: chosenDoctorId === 'tushar' ? 500 : 400,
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
