import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'

const MONGO_URL = process.env.MONGO_URL
const DB_NAME = process.env.DB_NAME || 'manas_sparsh'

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
  res.headers.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  return res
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

  if (route === 'appointments') {
    try {
      const db = await getDb()
      const items = await db
        .collection('appointments')
        .find({})
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray()
      return cors(NextResponse.json({ items }))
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
    const body = await request.json()

    if (route === 'appointments' || route === 'contact') {
      const { name, phone, email, service, message, preferredTime } = body || {}
      if (!name || !phone) {
        return cors(
          NextResponse.json({ error: 'Name and phone are required' }, { status: 400 })
        )
      }
      const db = await getDb()
      const doc = {
        id: uuidv4(),
        name: String(name).trim(),
        phone: String(phone).trim(),
        email: email ? String(email).trim() : '',
        service: service ? String(service).trim() : '',
        message: message ? String(message).trim() : '',
        preferredTime: preferredTime ? String(preferredTime).trim() : '',
        createdAt: new Date().toISOString(),
        source: route,
      }
      await db.collection('appointments').insertOne(doc)
      return cors(NextResponse.json({ success: true, id: doc.id }))
    }

    return cors(NextResponse.json({ error: 'Not found' }, { status: 404 }))
  } catch (e) {
    return cors(NextResponse.json({ error: e.message }, { status: 500 }))
  }
}
