'use client'

import { useEffect, useMemo, useState } from 'react'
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
  Calendar, Clock, CheckCircle2, XCircle, Trash2, User, Stethoscope,
  ArrowLeft, Users,
} from 'lucide-react'

const STATUS_META = {
  pending:   { label: 'Pending',   cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  confirmed: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  completed: { label: 'Completed', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 border-red-200' },
  'no-show': { label: 'No-show',   cls: 'bg-gray-100 text-gray-700 border-gray-200' },
}

export default function AdminBookings() {
  const [authed, setAuthed] = useState(false)
  const [key, setKey] = useState('')
  const [checking, setChecking] = useState(false)
  const [items, setItems] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('upcoming')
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
        await load(k)
      } else {
        localStorage.removeItem('msc_admin')
        setAuthed(false)
      }
    } catch (e) {
      toast.error('Could not verify.')
    } finally {
      setChecking(false)
    }
  }

  async function load(k = key) {
    setLoading(true)
    try {
      const r = await fetch('/api/bookings', { headers: { 'x-admin-key': k } })
      const d = await r.json()
      if (r.ok) {
        setItems(d.items || [])
        setStats(d.stats || null)
      } else toast.error(d.error || 'Failed')
    } catch (e) {
      toast.error('Network error')
    } finally {
      setLoading(false)
    }
  }

  async function patch(id, body) {
    try {
      const r = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
        body: JSON.stringify(body),
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      toast.success('Updated')
      setItems((p) => p.map((b) => (b.id === id ? { ...b, ...body } : b)))
    } catch (e) {
      toast.error(e.message)
    }
  }

  async function remove(id) {
    if (!confirm('Delete this booking permanently?')) return
    try {
      const r = await fetch(`/api/bookings/${id}`, {
        method: 'DELETE', headers: { 'x-admin-key': key },
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      setItems((p) => p.filter((b) => b.id !== id))
      toast.success('Deleted')
    } catch (e) {
      toast.error(e.message)
    }
  }

  function logout() {
    localStorage.removeItem('msc_admin')
    setAuthed(false)
    setKey('')
    setItems([])
  }

  const filtered = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    let arr = items
    if (filter === 'upcoming') arr = arr.filter((b) => b.date >= today && ['pending', 'confirmed'].includes(b.status))
    else if (filter === 'today') arr = arr.filter((b) => b.date === today)
    else if (filter === 'past') arr = arr.filter((b) => b.date < today || b.status === 'completed')
    else if (filter !== 'all') arr = arr.filter((b) => b.status === filter)
    if (query.trim()) {
      const q = query.toLowerCase()
      arr = arr.filter((b) =>
        b.name?.toLowerCase().includes(q) ||
        b.phone?.includes(q) ||
        b.bookingRef?.toLowerCase().includes(q) ||
        b.concern?.toLowerCase().includes(q)
      )
    }
    return arr
  }, [items, filter, query])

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
                <div className="font-display text-xl font-semibold text-emerald-950">Bookings Admin</div>
                <div className="text-xs text-emerald-700/70">Manas Sparsh Clinic</div>
              </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (key.trim()) verifyAndLoad(key.trim()) }} className="space-y-4">
              <div>
                <Label htmlFor="key" className="text-emerald-900">Admin Password</Label>
                <Input id="key" type="password" value={key}
                  onChange={(e) => setKey(e.target.value)} placeholder="Enter password"
                  className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500" />
              </div>
              <Button type="submit" disabled={checking}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                <LogIn className="h-4 w-4 mr-2" /> {checking ? 'Verifying...' : 'Login'}
              </Button>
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
              <Calendar className="h-4 w-4 text-white" />
            </div>
            <div>
              <div className="font-display font-semibold text-emerald-950 leading-tight">Bookings</div>
              <div className="text-[10px] uppercase tracking-wider text-emerald-700/70">Manas Sparsh Admin</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/admin">
              <Button variant="outline" size="sm" className="border-emerald-200">
                <Users className="h-4 w-4 mr-1.5" /> Leads
              </Button>
            </Link>
            <Button onClick={() => load()} variant="outline" size="sm" className="border-emerald-200">
              <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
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
            { k: 'total',     label: 'Total',     icon: Calendar },
            { k: 'today',     label: 'Today',     icon: Clock },
            { k: 'upcoming',  label: 'Upcoming',  icon: Calendar },
            { k: 'pending',   label: 'Pending',   icon: Clock },
            { k: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
            { k: 'cancelled', label: 'Cancelled', icon: XCircle },
          ].map((s) => (
            <Card key={s.k} className="border-emerald-100 shadow-soft">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-emerald-900/70">{s.label}</div>
                  <s.icon className="h-4 w-4 text-emerald-600" />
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
              <Input value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, phone, ref, concern..."
                className="pl-9 border-emerald-200 focus-visible:ring-emerald-500" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {['upcoming', 'today', 'pending', 'confirmed', 'completed', 'cancelled', 'past', 'all'].map((f) => (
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

        {/* List */}
        {loading && !items.length ? (
          <div className="text-center py-20 text-emerald-700">Loading...</div>
        ) : !filtered.length ? (
          <Card className="border-emerald-100">
            <CardContent className="py-16 text-center">
              <Calendar className="h-10 w-10 text-emerald-300 mx-auto mb-3" />
              <div className="text-emerald-800 font-medium">No bookings here</div>
              <div className="text-sm text-emerald-700/70 mt-1">
                Try a different filter or wait for new appointments.
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {filtered.map((b) => {
              const meta = STATUS_META[b.status] || STATUS_META.pending
              const isPast = b.date < new Date().toISOString().slice(0, 10)
              return (
                <Card key={b.id} className="border-emerald-100 shadow-soft hover:shadow-lg transition">
                  <CardContent className="p-5">
                    <div className="grid md:grid-cols-[auto_1fr_auto] gap-4 items-start">
                      <div className="flex md:flex-col items-center md:items-stretch gap-3 md:min-w-[110px]">
                        <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-center md:w-full">
                          <div className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold">
                            {new Date(b.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' })}
                          </div>
                          <div className="font-display text-2xl font-semibold text-emerald-950 leading-none mt-1">
                            {new Date(b.date + 'T00:00:00').getDate()}
                          </div>
                          <div className="text-xs text-emerald-700 mt-1">
                            {new Date(b.date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white border border-emerald-100 p-3 text-center md:w-full">
                          <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold">Time</div>
                          <div className="text-sm font-semibold text-emerald-950 mt-1">{b.slotLabel}</div>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="font-semibold text-emerald-950 text-lg">{b.name}</div>
                          <Badge className={`${meta.cls} border`}>{meta.label}</Badge>
                          <Badge variant="outline" className="border-emerald-200 text-emerald-700 font-mono text-[11px]">
                            {b.bookingRef}
                          </Badge>
                          {isPast && b.status !== 'completed' && (
                            <Badge variant="outline" className="border-amber-200 text-amber-700">past date</Badge>
                          )}
                        </div>
                        <div className="mt-2 grid sm:grid-cols-2 gap-1.5 text-sm">
                          <div className="flex items-center gap-2 text-emerald-800">
                            <Stethoscope className="h-4 w-4 text-emerald-600" /> {b.doctorName}
                          </div>
                          <a href={`tel:${b.phone}`} className="flex items-center gap-2 text-emerald-800 hover:text-emerald-600">
                            <Phone className="h-4 w-4 text-emerald-600" /> {b.phone}
                          </a>
                          {b.email && (
                            <div className="flex items-center gap-2 text-emerald-800 truncate">
                              <User className="h-4 w-4 text-emerald-600 shrink-0" /> {b.email}
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-emerald-800/70 text-xs">
                            Booked {new Date(b.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                          </div>
                        </div>
                        {b.concern && (
                          <div className="mt-3 rounded-lg bg-emerald-50/60 border border-emerald-100 p-3 text-sm text-emerald-900">
                            “{b.concern}”
                          </div>
                        )}
                      </div>

                      <div className="flex md:flex-col gap-2 md:min-w-[170px]">
                        <a
                          href={`https://wa.me/${b.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                            `Hello ${b.name}, this is Manas Sparsh Clinic. Your appointment with ${b.doctorName} on ${b.date} at ${b.slotLabel} is confirmed. Ref: ${b.bookingRef}.`
                          )}`}
                          target="_blank" rel="noreferrer" className="flex-1"
                        >
                          <Button size="sm" className="w-full bg-green-600 hover:bg-green-700 text-white">
                            <MessageCircle className="h-4 w-4 mr-1.5" /> WhatsApp
                          </Button>
                        </a>
                        <a href={`tel:${b.phone}`} className="flex-1">
                          <Button size="sm" variant="outline" className="w-full border-emerald-200">
                            <Phone className="h-4 w-4 mr-1.5" /> Call
                          </Button>
                        </a>
                        <Select value={b.status} onValueChange={(v) => patch(b.id, { status: v })}>
                          <SelectTrigger className="h-9 border-emerald-200 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(STATUS_META).map(([k, m]) => (
                              <SelectItem key={k} value={k}>{m.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button size="sm" variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => remove(b.id)}>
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
