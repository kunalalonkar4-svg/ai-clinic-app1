'use client'

import { useEffect, useState, useMemo } from 'react'
import AdminShell from '@/components/admin/AdminShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import {
  Phone, MessageCircle, Search, Users, UserPlus, RotateCw,
  CheckCircle2, XCircle, Send, Trash2, Calendar, Download, Sparkles,
  Flame, Snowflake, Cloud,
} from 'lucide-react'

const SCORE_META = {
  hot:  { label: 'Hot',  cls: 'bg-red-100 text-red-700 border-red-200',     icon: Flame },
  warm: { label: 'Warm', cls: 'bg-amber-100 text-amber-800 border-amber-200', icon: Cloud },
  cold: { label: 'Cold', cls: 'bg-sky-100 text-sky-800 border-sky-200',     icon: Snowflake },
}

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
  'booking':            'Booking Page',
  'call-button':        'Phone',
  'direct':             'Direct',
}

export default function LeadsPage() {
  return (
    <AdminShell>
      {({ adminKey }) => <LeadsContent adminKey={adminKey} />}
    </AdminShell>
  )
}

function LeadsContent({ adminKey }) {
  const [leads, setLeads] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => { load() }, [adminKey])

  async function load() {
    setLoading(true)
    try {
      const r = await fetch('/api/leads', { headers: { 'x-admin-key': adminKey } })
      const d = await r.json()
      if (r.ok) {
        setLeads(d.items || [])
        setStats(d.stats || null)
      } else toast.error(d.error || 'Failed')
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
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: JSON.stringify(patch),
      })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      toast.success('Updated')
      setLeads((p) => p.map((l) => (l.id === id ? { ...l, ...patch } : l)))
    } catch (e) { toast.error(e.message) }
  }

  async function deleteLead(id) {
    if (!confirm('Delete this lead permanently?')) return
    try {
      const r = await fetch(`/api/leads/${id}`, { method: 'DELETE', headers: { 'x-admin-key': adminKey } })
      if (!r.ok) throw new Error((await r.json()).error || 'Failed')
      setLeads((p) => p.filter((l) => l.id !== id))
      toast.success('Deleted')
    } catch (e) { toast.error(e.message) }
  }

  async function scoreLead(id) {
    setLeads((p) => p.map((l) => l.id === id ? { ...l, scoring: true } : l))
    try {
      const r = await fetch(`/api/leads/${id}/score`, {
        method: 'POST', headers: { 'x-admin-key': adminKey },
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error || 'Failed')
      setLeads((p) => p.map((l) => l.id === id ? {
        ...l, scoring: false, score: d.score, scoreLabel: d.label, scoreReason: d.reason,
      } : l))
      toast.success(`Scored: ${d.label.toUpperCase()} (${d.score})`)
    } catch (e) {
      setLeads((p) => p.map((l) => l.id === id ? { ...l, scoring: false } : l))
      toast.error(e.message)
    }
  }

  async function scoreAll() {
    const unscored = leads.filter((l) => !l.scoreLabel)
    if (!unscored.length) {
      toast('All leads already scored.')
      return
    }
    toast.info(`Scoring ${unscored.length} leads...`)
    for (const l of unscored.slice(0, 10)) {
      await scoreLead(l.id)
    }
    toast.success(`Done. Use again to score more.`)
  }

  const filtered = useMemo(() => {
    let arr = leads
    if (filter !== 'all') arr = arr.filter((l) => l.tag === filter)
    if (sourceFilter !== 'all') arr = arr.filter((l) => l.source === sourceFilter)
    if (query.trim()) {
      const q = query.toLowerCase()
      arr = arr.filter((l) =>
        l.name?.toLowerCase().includes(q) ||
        l.phone?.includes(q) ||
        l.message?.toLowerCase().includes(q) ||
        l.service?.toLowerCase().includes(q)
      )
    }
    return arr
  }, [leads, filter, sourceFilter, query])

  function exportCsv() {
    const rows = [
      ['Name', 'Phone', 'Email', 'Tag', 'Source', 'Service', 'Preferred Time', 'Message', 'Created At'],
      ...filtered.map((l) => [
        l.name || '', l.phone || '', l.email || '', l.tag || '',
        SOURCE_META[l.source] || l.source || '', l.service || '',
        l.preferredTime || '', (l.message || '').replace(/\n/g, ' '),
        l.createdAt || '',
      ]),
    ]
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `manas-sparsh-leads-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { k: 'total', label: 'Total', icon: Users, color: 'text-emerald-600' },
          { k: 'new', label: 'New', icon: UserPlus, color: 'text-blue-600' },
          { k: 'followUp', label: 'Follow-up', icon: RotateCw, color: 'text-amber-600' },
          { k: 'contacted', label: 'Contacted', icon: Send, color: 'text-indigo-600' },
          { k: 'converted', label: 'Converted', icon: CheckCircle2, color: 'text-emerald-600' },
          { k: 'closed', label: 'Closed', icon: XCircle, color: 'text-gray-600' },
        ].map((s) => (
          <Card key={s.k} className="border-emerald-100 shadow-soft">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs text-emerald-900/70">{s.label}</div>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <div className="mt-1 font-display text-2xl font-semibold text-emerald-950">
                {stats?.[s.k] ?? 0}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-emerald-100 shadow-soft">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 md:items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-600/60" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, concern, service..."
              className="pl-9 border-emerald-200 focus-visible:ring-emerald-500" />
          </div>
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-44 border-emerald-200">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sources</SelectItem>
              {Object.entries(SOURCE_META).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2 flex-wrap">
            {['all', 'new', 'follow-up', 'contacted', 'converted', 'closed'].map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  filter === f
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                }`}
              >{f === 'all' ? `All (${leads.length})` : TAG_META[f]?.label || f}</button>
            ))}
          </div>
          <Button onClick={scoreAll} variant="outline" size="sm" className="border-amber-200 text-amber-700">
            <Sparkles className="h-4 w-4 mr-1.5" /> Score with AI
          </Button>
          <Button onClick={exportCsv} variant="outline" size="sm" className="border-emerald-200">
            <Download className="h-4 w-4 mr-1.5" /> CSV
          </Button>
        </CardContent>
      </Card>

      {loading && !leads.length ? (
        <div className="text-center py-20 text-emerald-700">Loading...</div>
      ) : !filtered.length ? (
        <Card className="border-emerald-100">
          <CardContent className="py-16 text-center">
            <Users className="h-10 w-10 text-emerald-300 mx-auto mb-3" />
            <div className="text-emerald-800 font-medium">No leads here</div>
            <div className="text-sm text-emerald-700/70 mt-1">
              Try a different filter, or wait for new leads.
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
                        {lead.scoreLabel && SCORE_META[lead.scoreLabel] && (
                          <Badge className={`${SCORE_META[lead.scoreLabel].cls} border gap-1`}>
                            {(() => {
                              const Icon = SCORE_META[lead.scoreLabel].icon
                              return <Icon className="h-3 w-3" />
                            })()}
                            {SCORE_META[lead.scoreLabel].label} · {lead.score}
                          </Badge>
                        )}
                        {lead.isEmergency && (
                          <Badge className="bg-red-600 text-white">🚨 EMERGENCY</Badge>
                        )}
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
                      <Button size="sm" variant="outline"
                        className="border-amber-200 text-amber-700 hover:bg-amber-50"
                        disabled={lead.scoring}
                        onClick={() => scoreLead(lead.id)}>
                        <Sparkles className={`h-4 w-4 mr-1.5 ${lead.scoring ? 'animate-spin' : ''}`} />
                        {lead.scoring ? 'Scoring...' : (lead.scoreLabel ? 'Re-score' : 'Score')}
                      </Button>
                      <a
                        href={`https://wa.me/${(lead.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Hello ${lead.name}, this is Manas Sparsh Clinic. Thank you for reaching out!`
                        )}`}
                        target="_blank" rel="noreferrer" className="flex-1"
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
                      <Button size="sm" variant="ghost"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => deleteLead(lead.id)}>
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
  )
}
