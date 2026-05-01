'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import AdminShell from '@/components/admin/AdminShell'
import {
  Users, Calendar, MessageSquare, TrendingUp, TrendingDown,
  CheckCircle2, Clock, Phone, Bot, ChevronRight, RefreshCw,
  ArrowUpRight, Sparkles,
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'

const PIE_COLORS = ['#059669', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#6366f1', '#14b8a6', '#ec4899']

const SOURCE_LABEL = {
  'whatsapp-button': 'WhatsApp',
  'appointment-form': 'Appointment Form',
  'contact-form': 'Contact Form',
  'booking': 'Booking Page',
  'call-button': 'Phone',
  'direct': 'Direct',
}

export default function DashboardOverview() {
  return (
    <AdminShell>
      {({ adminKey }) => <DashboardContent adminKey={adminKey} />}
    </AdminShell>
  )
}

function DashboardContent({ adminKey }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const r = await fetch('/api/admin/analytics', { headers: { 'x-admin-key': adminKey } })
      const d = await r.json()
      if (r.ok) setData(d)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [adminKey])

  if (loading || !data) {
    return (
      <div className="py-20 text-center text-emerald-700">
        <Sparkles className="h-6 w-6 mx-auto mb-2 animate-pulse" />
        Loading dashboard...
      </div>
    )
  }

  const t = data.totals
  const trendUp = t.trend7 >= 0

  return (
    <div className="space-y-6">
      {/* Hero stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard
          label="Total Bookings" value={t.bookings}
          icon={Calendar} accent="from-emerald-500 to-teal-500"
          trend={t.trend7} trendLabel="vs prev 7d"
        />
        <StatCard
          label="Today's Bookings" value={t.todaysBookings}
          icon={Clock} accent="from-sky-500 to-blue-500"
        />
        <StatCard
          label="Upcoming" value={t.upcoming}
          icon={CheckCircle2} accent="from-violet-500 to-purple-500"
        />
        <StatCard
          label="Total Leads" value={t.leads}
          icon={Users} accent="from-amber-500 to-orange-500"
        />
        <StatCard
          label="AI Conversations" value={t.chats}
          icon={Bot} accent="from-pink-500 to-rose-500"
        />
      </div>

      {/* Daily chart */}
      <Card className="border-emerald-100 shadow-soft">
        <CardContent className="p-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-display text-lg font-semibold text-emerald-950">Last 14 days</div>
              <div className="text-xs text-emerald-900/60">
                Bookings, leads & AI chats per day
              </div>
            </div>
            <Badge className={`${trendUp ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'} border-0`}>
              {trendUp ? <TrendingUp className="h-3.5 w-3.5 mr-1" /> : <TrendingDown className="h-3.5 w-3.5 mr-1" />}
              {t.trend7 > 0 ? '+' : ''}{t.trend7}% vs prev 7d
            </Badge>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.daily} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gL" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2efe6" />
                <XAxis dataKey="label" tick={{ fill: '#0f5132', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#0f5132', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #d1fae5', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="bookings" stroke="#059669" strokeWidth={2.2} fill="url(#gB)" name="Bookings" />
                <Area type="monotone" dataKey="leads" stroke="#0ea5e9" strokeWidth={2} fill="url(#gL)" name="Leads" />
                <Area type="monotone" dataKey="chats" stroke="#f59e0b" strokeWidth={2} fill="url(#gC)" name="AI Chats" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Pie / breakdown row */}
      <div className="grid lg:grid-cols-3 gap-5">
        <PieCard
          title="Lead Sources"
          subtitle="Where leads come from"
          data={(data.sources || []).map(s => ({ name: SOURCE_LABEL[s.name] || s.name, value: s.value }))}
        />
        <PieCard
          title="Doctor Bookings"
          subtitle="Distribution by doctor"
          data={data.doctors || []}
        />
        <PieCard
          title="Booking Status"
          subtitle="Pipeline overview"
          data={data.statuses || []}
        />
      </div>

      {/* Recent activity */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="border-emerald-100 shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="font-display text-lg font-semibold text-emerald-950">Recent Bookings</div>
              <Link href="/admin/bookings" className="text-xs text-emerald-700 hover:text-emerald-900 inline-flex items-center">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {(data.recentBookings || []).length === 0 ? (
              <div className="text-sm text-emerald-900/60 py-6 text-center">No bookings yet.</div>
            ) : (
              <div className="divide-y divide-emerald-50">
                {data.recentBookings.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white grid place-items-center text-sm font-semibold">
                      {(b.name || '?').charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-emerald-950 truncate">{b.name}</div>
                      <div className="text-xs text-emerald-900/60 truncate">
                        {b.doctorName} · {b.date} {b.slotLabel}
                      </div>
                    </div>
                    <Badge variant="outline" className="border-emerald-200 text-emerald-700 font-mono text-[10px]">
                      {b.bookingRef}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-emerald-100 shadow-soft">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="font-display text-lg font-semibold text-emerald-950">Recent Leads</div>
              <Link href="/admin/leads" className="text-xs text-emerald-700 hover:text-emerald-900 inline-flex items-center">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {(data.recentLeads || []).length === 0 ? (
              <div className="text-sm text-emerald-900/60 py-6 text-center">No leads yet.</div>
            ) : (
              <div className="divide-y divide-emerald-50">
                {data.recentLeads.map((l) => (
                  <div key={l.id} className="py-2.5 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white grid place-items-center text-sm font-semibold">
                      {(l.name || '?').charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-emerald-950 truncate">{l.name}</div>
                      <div className="text-xs text-emerald-900/60 truncate">
                        {l.phone} · {SOURCE_LABEL[l.source] || l.source}
                      </div>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border border-emerald-100 capitalize">
                      {l.tag}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Conversion */}
      <Card className="border-emerald-100 shadow-soft bg-gradient-to-br from-emerald-50 to-sky-50">
        <CardContent className="p-5 grid sm:grid-cols-3 gap-3 items-center">
          <div>
            <div className="text-xs uppercase tracking-wider text-emerald-700 font-semibold">Lead → Booking conversion</div>
            <div className="font-display text-3xl font-semibold text-emerald-950 mt-1">
              {t.conversion}%
            </div>
            <div className="text-xs text-emerald-900/70 mt-1">
              {t.bookings} bookings out of {t.leads} leads
            </div>
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2 text-sm text-emerald-900">
              <ArrowUpRight className="h-4 w-4 text-emerald-600" />
              <span>Try the AI chat or WhatsApp button to bring more leads into bookings.</span>
            </div>
            <div className="mt-3 flex gap-2">
              <Link href="/admin/bookings">
                <Button size="sm" variant="outline" className="border-emerald-200">
                  <Calendar className="h-4 w-4 mr-1.5" /> Manage bookings
                </Button>
              </Link>
              <Link href="/admin/leads">
                <Button size="sm" variant="outline" className="border-emerald-200">
                  <Users className="h-4 w-4 mr-1.5" /> Manage leads
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, accent, trend, trendLabel }) {
  return (
    <Card className="border-emerald-100 shadow-soft">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs text-emerald-900/70">{label}</div>
          <div className={`h-7 w-7 rounded-lg bg-gradient-to-br ${accent} grid place-items-center`}>
            <Icon className="h-3.5 w-3.5 text-white" />
          </div>
        </div>
        <div className="mt-1 font-display text-2xl font-semibold text-emerald-950">{value}</div>
        {typeof trend === 'number' && (
          <div className={`text-[11px] mt-0.5 inline-flex items-center gap-0.5 ${
            trend >= 0 ? 'text-emerald-700' : 'text-red-600'
          }`}>
            {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {trend > 0 ? '+' : ''}{trend}% {trendLabel}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function PieCard({ title, subtitle, data }) {
  const total = (data || []).reduce((s, d) => s + d.value, 0)
  return (
    <Card className="border-emerald-100 shadow-soft">
      <CardContent className="p-5">
        <div className="font-display text-lg font-semibold text-emerald-950">{title}</div>
        <div className="text-xs text-emerald-900/60 mb-3">{subtitle}</div>
        {total === 0 ? (
          <div className="py-10 text-center text-sm text-emerald-900/50">No data yet</div>
        ) : (
          <div className="grid grid-cols-2 gap-2 items-center">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} dataKey="value" nameKey="name"
                    innerRadius={36} outerRadius={62} paddingAngle={2}>
                    {data.map((d, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #d1fae5', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-1.5">
              {data.map((d, i) => (
                <li key={i} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="flex-1 text-emerald-900 capitalize truncate">{d.name}</span>
                  <span className="font-semibold text-emerald-950">{d.value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
