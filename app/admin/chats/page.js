'use client'

import { useEffect, useState } from 'react'
import AdminShell from '@/components/admin/AdminShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Bot, User, ChevronRight, MessageSquare, RefreshCw } from 'lucide-react'

export default function AdminChatsPage() {
  return (
    <AdminShell>
      {({ adminKey }) => <ChatsContent adminKey={adminKey} />}
    </AdminShell>
  )
}

function ChatsContent({ adminKey }) {
  const [sessions, setSessions] = useState([])
  const [active, setActive] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { loadSessions() }, [adminKey])

  async function loadSessions() {
    setLoading(true)
    try {
      const r = await fetch('/api/chat/sessions', { headers: { 'x-admin-key': adminKey } })
      const d = await r.json()
      if (r.ok) setSessions(d.sessions || [])
      else toast.error(d.error || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  async function loadMessages(sid) {
    setActive(sid)
    setMessages([])
    try {
      const r = await fetch(`/api/chat/history?sessionId=${encodeURIComponent(sid)}`)
      const d = await r.json()
      if (r.ok) setMessages(d.messages || [])
    } catch (e) {
      toast.error('Failed to load messages')
    }
  }

  return (
    <div className="grid lg:grid-cols-[320px_1fr] gap-5">
      {/* Sessions list */}
      <Card className="border-emerald-100 shadow-soft">
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b border-emerald-100 flex items-center justify-between">
            <div>
              <div className="font-display font-semibold text-emerald-950">AI Sessions</div>
              <div className="text-[11px] text-emerald-900/60">{sessions.length} total</div>
            </div>
            <Button onClick={loadSessions} variant="ghost" size="sm">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto divide-y divide-emerald-50">
            {loading && !sessions.length && (
              <div className="p-6 text-center text-emerald-700 text-sm">Loading...</div>
            )}
            {!loading && !sessions.length && (
              <div className="p-6 text-center text-emerald-900/60 text-sm">
                <MessageSquare className="h-8 w-8 mx-auto text-emerald-300 mb-2" />
                No AI conversations yet
              </div>
            )}
            {sessions.map((s) => {
              const isActive = active === s.sessionId
              return (
                <button
                  key={s.sessionId}
                  onClick={() => loadMessages(s.sessionId)}
                  className={`w-full text-left px-4 py-3 transition ${
                    isActive ? 'bg-emerald-50' : 'hover:bg-emerald-50/60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white grid place-items-center shrink-0">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-mono text-emerald-900 truncate">
                        {s.sessionId.replace('sess_', '').slice(0, 18)}
                      </div>
                      <div className="text-[11px] text-emerald-900/60 mt-0.5">
                        {new Date(s.lastAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      </div>
                    </div>
                    <Badge variant="outline" className="border-emerald-200 text-emerald-700 text-[10px] shrink-0">
                      {s.count} msg
                    </Badge>
                  </div>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Conversation viewer */}
      <Card className="border-emerald-100 shadow-soft min-h-[60vh]">
        <CardContent className="p-0 h-full flex flex-col">
          {!active ? (
            <div className="flex-1 grid place-items-center text-center p-10">
              <div>
                <div className="h-14 w-14 rounded-full bg-emerald-50 grid place-items-center mx-auto mb-3">
                  <ChevronRight className="h-6 w-6 text-emerald-500" />
                </div>
                <div className="text-emerald-900 font-medium">Select a session</div>
                <div className="text-sm text-emerald-900/60 mt-1">
                  Pick any conversation on the left to read what visitors are asking the AI.
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="px-5 py-3 border-b border-emerald-100 flex items-center justify-between">
                <div>
                  <div className="font-mono text-xs text-emerald-900">{active}</div>
                  <div className="text-[11px] text-emerald-900/60">
                    {messages.length} messages
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-emerald-50/30 max-h-[68vh]">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                    {m.role !== 'user' && (
                      <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 grid place-items-center shrink-0">
                        <Bot className="h-3.5 w-3.5 text-white" />
                      </div>
                    )}
                    <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                      m.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-md'
                        : 'bg-white border border-emerald-100 text-emerald-950 rounded-bl-md'
                    }`}>
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                      <div className={`text-[10px] mt-1 ${m.role === 'user' ? 'text-emerald-100/80' : 'text-emerald-900/50'} text-right`}>
                        {new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                      </div>
                    </div>
                    {m.role === 'user' && (
                      <div className="h-7 w-7 rounded-full bg-emerald-200 grid place-items-center shrink-0">
                        <User className="h-3.5 w-3.5 text-emerald-800" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
