'use client'

import { useEffect, useState, useMemo } from 'react'
import AdminShell from '@/components/admin/AdminShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet'
import { toast } from 'sonner'
import {
  Phone, MessageCircle, Search, Users, Calendar, FileText, Loader2,
  Sparkles, Flame, Snowflake, Cloud, Send, Stethoscope, Clock,
  ChevronRight, Plus, X,
} from 'lucide-react'

const SCORE_META = {
  hot:  { label: 'Hot',  cls: 'bg-red-100 text-red-700 border-red-200',     icon: Flame },
  warm: { label: 'Warm', cls: 'bg-amber-100 text-amber-800 border-amber-200', icon: Cloud },
  cold: { label: 'Cold', cls: 'bg-sky-100 text-sky-800 border-sky-200',     icon: Snowflake },
}

export default function AdminPatientsPage() {
  return (
    <AdminShell>
      {({ adminKey }) => <PatientsContent adminKey={adminKey} />}
    </AdminShell>
  )
}

function PatientsContent({ adminKey }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [activePhone, setActivePhone] = useState(null)

  useEffect(() => { load() }, [adminKey])

  async function load() {
    setLoading(true)
    try {
      const r = await fetch('/api/patients', { headers: { 'x-admin-key': adminKey } })
      const d = await r.json()
      if (r.ok) setItems(d.items || [])
    } finally {
      setLoading(false)
    }
  }

  const filtered = useMemo(() => {
    let arr = items
    if (filter !== 'all') arr = arr.filter((p) => p.scoreLabel === filter)
    if (query.trim()) {
      const q = query.toLowerCase()
      arr = arr.filter((p) =>
        p.name?.toLowerCase().includes(q) ||
        p.phone?.includes(q)
      )
    }
    return arr
  }, [items, query, filter])

  return (
    <div className="space-y-5">
      <Card className="border-emerald-100 shadow-soft">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 md:items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600/60" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or phone..."
              className="pl-9 border-emerald-200 focus-visible:ring-emerald-500" />
          </div>
          <div className="flex gap-2">
            {['all', 'hot', 'warm', 'cold'].map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition capitalize ${
                  filter === f
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                }`}
              >{f}</button>
            ))}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12 text-emerald-700"><Loader2 className="h-5 w-5 animate-spin inline mr-2" /> Loading patients...</div>
      ) : !filtered.length ? (
        <Card className="border-emerald-100">
          <CardContent className="py-16 text-center">
            <Users className="h-10 w-10 text-emerald-300 mx-auto mb-3" />
            <div className="text-emerald-800 font-medium">No patients yet</div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map((p) => {
            const score = SCORE_META[p.scoreLabel] || null
            return (
              <button
                key={p.phone}
                onClick={() => setActivePhone(p.phone)}
                className="text-left"
              >
                <Card className="border-emerald-100 shadow-soft hover:shadow-lg transition cursor-pointer">
                  <CardContent className="p-4 flex items-start gap-3">
                    <div className="h-11 w-11 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white grid place-items-center font-semibold shrink-0">
                      {(p.name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="font-semibold text-emerald-950 truncate">{p.name || 'Unknown'}</div>
                        {score && (
                          <Badge className={`${score.cls} border text-[10px] gap-1`}>
                            <score.icon className="h-3 w-3" /> {score.label}
                            {p.score !== null && p.score !== undefined && ` ${p.score}`}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-emerald-900/70 mt-0.5">{p.phone}</div>
                      <div className="flex gap-3 text-[11px] text-emerald-900/60 mt-1.5">
                        <span>📅 {p.bookingCount || 0} bookings</span>
                        <span>👤 {p.leadCount || 0} leads</span>
                        <span>{new Date(p.lastAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-emerald-400 mt-2" />
                  </CardContent>
                </Card>
              </button>
            )
          })}
        </div>
      )}

      <PatientDrawer
        phone={activePhone}
        onClose={() => setActivePhone(null)}
        adminKey={adminKey}
        onChange={load}
      />
    </div>
  )
}

function PatientDrawer({ phone, onClose, adminKey, onChange }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [noteAuthor, setNoteAuthor] = useState('Dr. Tushar')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (!phone) return
    setData(null)
    setLoading(true)
    fetch(`/api/patients/${encodeURIComponent(phone)}`, { headers: { 'x-admin-key': adminKey } })
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [phone, adminKey])

  async function addNote() {
    if (!noteText.trim()) return
    setAdding(true)
    try {
      const r = await fetch(`/api/patients/${encodeURIComponent(phone)}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify({ author: noteAuthor, text: noteText }),
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      const j = await r.json()
      setData((p) => ({ ...p, notes: [j.note, ...(p.notes || [])] }))
      setNoteText('')
      toast.success('Note added')
    } catch (e) {
      toast.error(e.message)
    } finally {
      setAdding(false)
    }
  }

  return (
    <Sheet open={!!phone} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        {loading || !data ? (
          <div className="py-20 text-center text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin inline mr-2" /> Loading patient...
          </div>
        ) : (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white grid place-items-center text-lg font-semibold">
                  {(data.profile?.name || '?').charAt(0).toUpperCase()}
                </div>
                <div>
                  <SheetTitle className="text-emerald-950">{data.profile?.name || 'Unknown'}</SheetTitle>
                  <SheetDescription className="text-emerald-700">{data.phone}</SheetDescription>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <a href={`tel:${data.phone}`} className="flex-1">
                  <Button size="sm" variant="outline" className="w-full border-emerald-200">
                    <Phone className="h-4 w-4 mr-1.5" /> Call
                  </Button>
                </a>
                <a
                  href={`https://wa.me/${data.phone.replace(/\D/g, '')}`}
                  target="_blank" rel="noreferrer" className="flex-1"
                >
                  <Button size="sm" className="w-full bg-green-600 hover:bg-green-700 text-white">
                    <MessageCircle className="h-4 w-4 mr-1.5" /> WhatsApp
                  </Button>
                </a>
              </div>
            </SheetHeader>

            {/* Bookings */}
            <div className="mt-6">
              <div className="text-xs uppercase tracking-wider text-emerald-700 font-semibold mb-2 flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5" /> Appointment History ({data.bookings.length})
              </div>
              {data.bookings.length === 0 ? (
                <div className="text-sm text-emerald-900/60">No appointments yet.</div>
              ) : (
                <div className="space-y-2">
                  {data.bookings.map((b) => (
                    <div key={b.id} className="rounded-lg border border-emerald-100 bg-white p-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Stethoscope className="h-4 w-4 text-emerald-600" />
                          <span className="font-medium text-emerald-950 text-sm">{b.doctorName}</span>
                          <Badge variant="outline" className="border-emerald-200 text-emerald-700 font-mono text-[10px]">
                            {b.bookingRef}
                          </Badge>
                        </div>
                        <Badge className="capitalize bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border border-emerald-100">
                          {b.status}
                        </Badge>
                      </div>
                      <div className="text-xs text-emerald-900/70 mt-1.5">
                        {b.date} · {b.slotLabel}
                      </div>
                      {b.concern && (
                        <div className="text-sm text-emerald-900/80 mt-2 italic">“{b.concern}”</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="mt-6">
              <div className="text-xs uppercase tracking-wider text-emerald-700 font-semibold mb-2 flex items-center gap-2">
                <FileText className="h-3.5 w-3.5" /> Doctor Notes ({data.notes.length})
              </div>
              <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3 mb-3">
                <Label className="text-xs text-emerald-900">Add a note</Label>
                <div className="grid grid-cols-3 gap-2 mt-1.5">
                  <Input
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    className="col-span-1 border-emerald-200 text-xs"
                    placeholder="Author"
                  />
                  <Textarea
                    rows={2}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="col-span-2 border-emerald-200 text-sm"
                    placeholder="Visit summary, treatment plan, observations..."
                  />
                </div>
                <Button onClick={addNote} disabled={adding || !noteText.trim()} size="sm"
                  className="mt-2 bg-emerald-700 hover:bg-emerald-800 text-white">
                  {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Plus className="h-3.5 w-3.5 mr-1.5" />}
                  Save Note
                </Button>
              </div>
              {data.notes.length === 0 ? (
                <div className="text-sm text-emerald-900/60">No notes yet.</div>
              ) : (
                <div className="space-y-2">
                  {data.notes.map((n) => (
                    <div key={n.id} className="rounded-lg border border-emerald-100 bg-white p-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold text-emerald-800">{n.author}</div>
                        <div className="text-[10px] text-emerald-900/50">
                          {new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      </div>
                      <div className="text-sm text-emerald-900 mt-1.5 whitespace-pre-wrap">{n.text}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lead history */}
            {data.leads.length > 0 && (
              <div className="mt-6">
                <div className="text-xs uppercase tracking-wider text-emerald-700 font-semibold mb-2 flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" /> Contact History ({data.leads.length})
                </div>
                <div className="space-y-2">
                  {data.leads.map((l) => (
                    <div key={l.id} className="rounded-lg border border-emerald-100 bg-white p-3 text-sm">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <Badge variant="outline" className="border-emerald-200 text-emerald-700 capitalize text-[10px]">
                          {l.source} · {l.tag}
                        </Badge>
                        <div className="text-[10px] text-emerald-900/50">
                          {new Date(l.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                        </div>
                      </div>
                      {l.message && <div className="text-sm text-emerald-900/80 mt-1.5">{l.message}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
