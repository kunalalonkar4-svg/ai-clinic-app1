'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Toaster, toast } from 'sonner'
import {
  LogIn, Lock, Phone, MessageCircle, RefreshCw, LogOut, Search,
  Users, UserPlus, RotateCw, CheckCircle2, XCircle, Send,
  Trash2, Calendar,
} from 'lucide-react'

const TAG_META = {
  new:         { label: 'New',        cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  'follow-up': { label: 'Follow-up',  cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  contacted:   { label: 'Contacted',  cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  converted:   { label: 'Converted',  cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  closed:      { label: 'Closed',     cls: 'bg-gray-100 text-gray-700 border-gray-200' },
}

const SOURCE_META = {
  'whatsapp-button':    'WhatsApp Button',
  'appointment-form':   'Appointment Form',
  'contact-form':       'Contact Form',
  'call-button':        'Phone',
  'direct':             'Direct',
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [key, setKey] = useState('')
  const [checking, setChecking] = useState(false)
  const [leads, setLeads] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('msc_admin') : ''
    if (saved) {
      setKey(saved)
      verifyAndLoad(saved)
    }
  }, [])

  async function verifyAndLoad(k) {
    setChecking(true)
    try {
      const r = await fetch('/api/admin/verify', { headers: { 'x-admin-key': k } })
      const d = await r.json()
      if (d.ok) {
        setAuthed(true)
        localStorage.setItem('msc_admin', k)
        await loadLeads(k)
      } else {
        localStorage.removeItem('msc_admin')
        setAuthed(false)
      }
    } catch (e) {
      toast.error('Could not verify. Check connection.')
    } finally {
      setChecking(false)
    }
  }

  async function loadLeads(k = key) {
    setLoading(true)
    try {
      const r = await fetch('/api/leads', { headers: { 'x-admin-key': k } })
      const d = await r.json()
      if (r.ok) {
        setLeads(d.items || [])
        setStats(d.stats || null)
      } else {
        toast.error(d.error || 'Failed to load')
      }
    } catch (e) {
      toast.error('Network error')
    } finally {
      setLoading(false)
    }
  }

  async function updateLead(id, patch) {
    try {
      const r = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
        body: JSON.stringify(patch),
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      toast.success('Updated')
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))
    } catch (e) {
      toast.error(e.message)
    }
  }

  async function deleteLead(id) {
    if (!confirm('Delete this lead permanently?')) return
    try {
      const r = await fetch(`/api/leads/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': key },
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      setLeads((prev) => prev.filter((l) => l.id !== id))
      toast.success('Deleted')
    } catch (e) {
      toast.error(e.message)
    }
  }

  function logout() {
    localStorage.removeItem('msc_admin')
    setAuthed(false)
    setKey('')
    setLeads([])
    setStats(null)
  }

  const filtered = useMemo(() => {
    let items = leads
    if (filter !== 'all') items = items.filter((l) => l.tag === filter)
    if (query.trim()) {
      const q = query.toLowerCase()
      items = items.filter(
        (l) =>
          l.name?.toLowerCase().includes(q) ||
          l.phone?.includes(q) ||
          l.message?.toLowerCase().includes(q) ||
          l.service?.toLowerCase().includes(q)
      )
    }
    return items
  }, [leads, filter, query])

  if (!authed) {
    return (
      <div className="min-h-screen bg-hero-gradient grid place-items-center p-4">
        <Toaster position="top-center" richColors />
        <Card className="w-full max-w-md shadow-soft border-emerald-100">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 grid place-items-center">
                <Lock className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-display text-xl font-semibold text-emerald-950">Admin Panel</div>
                <div className="text-xs text-emerald-700/70">Manas Sparsh Clinic</div>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!key.trim()) return
                verifyAndLoad(key.trim())
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="key" className="text-emerald-900">Admin Password</Label>
                <Input
                  id="key"
                  type="password"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                />
              </div>
              <Button
                type="submit"
                disabled={checking}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
              >
                <LogIn className="h-4 w-4 mr-2" />
                {checking ? 'Verifying...' : 'Login'}
              </Button>
              <p className="text-xs text-emerald-900/60 text-center">
                Default password: <code className="bg-emerald-50 px-1.5 py-0.5 rounded">manas2025</code> — change via <code>ADMIN_KEY</code> in .env
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-soft-mesh">
      <Toaster position="top-center" richColors />
      <header className="sticky top-0 z-30 glass border-b border-emerald-100">
        <div className="container mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500 grid place-items-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <div>
              <div className="font-display font-semibold text-emerald-950 leading-tight">Lead Dashboard</div>
              <div className="text-[10px] uppercase tracking-wider text-emerald-700/70">Manas Sparsh Admin</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/bookings">
              <Button variant="outline" size="sm" className="border-emerald-200">
                <Calendar className="h-4 w-4 mr-1.5" /> Bookings
              </Button>
            </Link>
            <Button onClick={() => loadLeads()} variant="outline" size="sm" className="border-emerald-200">
              <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={logout} variant="outline" size="sm" className="border-emerald-200">
              <LogOut className="h-4 w-4 mr-1.5" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 md:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
          {[
            { k: 'total', label: 'Total', icon: Users, color: 'emerald' },
            { k: 'new', label: 'New', icon: UserPlus, color: 'blue' },
            { k: 'followUp', label: 'Follow-up', icon: RotateCw, color: 'amber' },
            { k: 'contacted', label: 'Contacted', icon: Send, color: 'indigo' },
            { k: 'converted', label: 'Converted', icon: CheckCircle2, color: 'emerald' },
            { k: 'closed', label: 'Closed', icon: XCircle, color: 'gray' },
          ].map((s) => (
            <Card key={s.k} className="border-emerald-100 shadow-soft">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-emerald-900/70">{s.label}</div>
                  <s.icon className={`h-4 w-4 text-${s.color}-600`} />
                </div>
                <div className="mt-1 font-display text-2xl font-semibold text-emerald-950">
                  {stats?.[s.k] ?? 0}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card className="border-emerald-100 shadow-soft mb-5">
          <CardContent className="p-4 flex flex-col md:flex-row gap-3 md:items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600/60" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, phone, concern, service..."
                className="pl-9 border-emerald-200 focus-visible:ring-emerald-500"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {['all', 'new', 'follow-up', 'contacted', 'converted', 'closed'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    filter === f
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  {f === 'all' ? `All (${leads.length})` : TAG_META[f]?.label || f}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Leads list */}
        {loading && !leads.length ? (
          <div className="text-center py-20 text-emerald-700">Loading...</div>
        ) : !filtered.length ? (
          <Card className="border-emerald-100">
            <CardContent className="py-16 text-center">
              <Users className="h-10 w-10 text-emerald-300 mx-auto mb-3" />
              <div className="text-emerald-800 font-medium">No leads yet</div>
              <div className="text-sm text-emerald-700/70 mt-1">
                Leads will appear here as visitors contact you.
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {filtered.map((lead) => {
              const meta = TAG_META[lead.tag] || TAG_META.new
              return (
                <Card key={lead.id} className="border-emerald-100 shadow-soft hover:shadow-lg transition">
                  <CardContent className="p-5">
                    <div className="grid md:grid-cols-[1fr_auto] gap-4">
                      <div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white grid place-items-center font-semibold">
                            {(lead.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-emerald-950">{lead.name || 'Unknown'}</div>
                            <div className="text-xs text-emerald-900/60">
                              {new Date(lead.createdAt).toLocaleString('en-IN', {
                                dateStyle: 'medium', timeStyle: 'short',
                              })}
                            </div>
                          </div>
                          <Badge className={`${meta.cls} border`}>{meta.label}</Badge>
                          <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                            {SOURCE_META[lead.source] || lead.source}
                          </Badge>
                        </div>

                        <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm">
                          <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-emerald-800 hover:text-emerald-600">
                            <Phone className="h-4 w-4" /> {lead.phone}
                          </a>
                          {lead.email && (
                            <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-emerald-800 hover:text-emerald-600 truncate">
                              <Send className="h-4 w-4 shrink-0" /> {lead.email}
                            </a>
                          )}
                          {lead.service && (
                            <div className="flex items-center gap-2 text-emerald-800">
                              <CheckCircle2 className="h-4 w-4" /> {lead.service}
                            </div>
                          )}
                          {lead.preferredTime && (
                            <div className="flex items-center gap-2 text-emerald-800">
                              <Calendar className="h-4 w-4" /> {lead.preferredTime}
                            </div>
                          )}
                        </div>

                        {lead.message && (
                          <div className="mt-3 rounded-lg bg-emerald-50/60 border border-emerald-100 p-3 text-sm text-emerald-900">
                            “{lead.message}”
                          </div>
                        )}
                      </div>

                      <div className="flex md:flex-col gap-2 md:items-stretch">
                        <a
                          href={`https://wa.me/${lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                            `Hello ${lead.name}, this is Manas Sparsh Clinic. Thank you for reaching out!`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1"
                        >
                          <Button size="sm" className="w-full bg-green-600 hover:bg-green-700 text-white">
                            <MessageCircle className="h-4 w-4 mr-1.5" /> WhatsApp
                          </Button>
                        </a>
                        <a href={`tel:${lead.phone}`} className="flex-1">
                          <Button size="sm" variant="outline" className="w-full border-emerald-200">
                            <Phone className="h-4 w-4 mr-1.5" /> Call
                          </Button>
                        </a>
                        <Select value={lead.tag} onValueChange={(v) => updateLead(lead.id, { tag: v })}>
                          <SelectTrigger className="h-9 border-emerald-200 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(TAG_META).map(([k, m]) => (
                              <SelectItem key={k} value={k}>{m.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => deleteLead(lead.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-1.5" /> Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
