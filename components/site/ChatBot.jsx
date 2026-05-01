'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  MessageCircle, Send, Bot, User, Loader2, Sparkles, X, RefreshCw,
  AlertCircle, Calendar, Phone, Languages,
} from 'lucide-react'
import Link from 'next/link'
import { CLINIC, waLink } from '@/lib/clinic'

const SUGGESTIONS = [
  'I feel anxious lately, what can I do?',
  'How do I know if I\'m depressed?',
  'I can\'t sleep at night, please help',
  'Mujhe stress bahut ho raha hai',
  'Should I book an appointment?',
]

function getSessionId() {
  if (typeof window === 'undefined') return 'tmp'
  let s = localStorage.getItem('msc_chat_sid')
  if (!s) {
    s = 'sess_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
    localStorage.setItem('msc_chat_sid', s)
  }
  return s
}

function clearSession() {
  if (typeof window === 'undefined') return
  localStorage.removeItem('msc_chat_sid')
}

// Simple markdown-lite renderer for paragraphs, bold, lists
function MessageBody({ text }) {
  if (!text) return null
  const lines = text.split('\n')
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1.5" />
        const m = line.match(/^[\-\*•]\s+(.*)$/)
        if (m) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-emerald-600 mt-1.5 h-1 w-1 rounded-full bg-emerald-500 shrink-0" />
              <span dangerouslySetInnerHTML={{ __html: renderInline(m[1]) }} />
            </div>
          )
        }
        const num = line.match(/^(\d+)\.\s+(.*)$/)
        if (num) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="text-emerald-700 font-semibold text-xs">{num[1]}.</span>
              <span dangerouslySetInnerHTML={{ __html: renderInline(num[2]) }} />
            </div>
          )
        }
        const head = line.match(/^#{1,4}\s+(.*)$/)
        if (head) {
          return <div key={i} className="font-semibold text-emerald-900 mt-1" dangerouslySetInnerHTML={{ __html: renderInline(head[1]) }} />
        }
        return <p key={i} dangerouslySetInnerHTML={{ __html: renderInline(line) }} />
      })}
    </div>
  )
}

function renderInline(s) {
  // bold **x**
  let out = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  // italics *x*
  out = out.replace(/(^|\s)\*([^*]+)\*(\s|$)/g, '$1<em>$2</em>$3')
  // links [text](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a class="text-emerald-700 underline" href="$2" target="_blank" rel="noreferrer">$1</a>')
  // /book or /contact relative links bare
  out = out.replace(/\B\/(book|contact|services|about)\b/g, '<a class="text-emerald-700 underline" href="/$1">/$1</a>')
  return out
}

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)
  const sessionIdRef = useRef('')
  const scrollRef = useRef(null)

  useEffect(() => {
    sessionIdRef.current = getSessionId()
  }, [])

  // Load history when chat opens
  useEffect(() => {
    if (!open) return
    setHasUnread(false)
    if (messages.length > 0) return
    fetch(`/api/chat/history?sessionId=${encodeURIComponent(sessionIdRef.current)}`)
      .then((r) => r.json())
      .then((d) => {
        const msgs = d.messages || []
        if (!msgs.length) {
          setMessages([{
            role: 'assistant',
            content:
              "Namaste 🙏 I'm Sparsh, the AI companion of Manas Sparsh Clinic. I'm here to listen, share simple coping techniques, and help you decide if you'd like to talk to one of our doctors.\n\nYou can write to me in **English, Hindi or Hinglish** — whatever feels natural.\n\n_(I'm an AI companion, not a substitute for medical advice.)_\n\nHow are you feeling today?",
            createdAt: new Date().toISOString(),
            isWelcome: true,
          }])
        } else {
          setMessages(msgs)
        }
      })
      .catch(() => {})
  }, [open])

  // Scroll to bottom on new message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, sending])

  async function send(text) {
    const t = (text ?? input).trim()
    if (!t || sending) return
    setInput('')
    const userMsg = { role: 'user', content: t, createdAt: new Date().toISOString() }
    setMessages((m) => [...m.filter((x) => !x.isWelcome), userMsg])
    setSending(true)
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionIdRef.current, message: t }),
      })
      const d = await r.json()
      const reply = d.reply || 'Sorry, something went wrong. Please try again or WhatsApp the clinic.'
      setMessages((m) => [...m, {
        role: 'assistant', content: reply, createdAt: new Date().toISOString(), errored: !!d.errored,
      }])
      if (!open) setHasUnread(true)
    } catch (e) {
      setMessages((m) => [...m, {
        role: 'assistant',
        content: "I'm having trouble connecting. Please try again or reach us on WhatsApp at +91 81097 90451.",
        createdAt: new Date().toISOString(),
        errored: true,
      }])
    } finally {
      setSending(false)
    }
  }

  function startNew() {
    clearSession()
    sessionIdRef.current = getSessionId()
    setMessages([])
    setTimeout(() => {
      // re-trigger welcome
      fetch(`/api/chat/history?sessionId=${encodeURIComponent(sessionIdRef.current)}`)
        .then((r) => r.json())
        .then(() => {
          setMessages([{
            role: 'assistant',
            content: "New chat started. How can I support you today?",
            createdAt: new Date().toISOString(),
            isWelcome: true,
          }])
        })
    }, 50)
  }

  return (
    <>
      {/* Floating trigger - stacked above WhatsApp button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Chat with AI"
        className="fixed bottom-24 right-5 z-40 group"
      >
        <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30" />
        <span className="relative flex items-center gap-2 bg-gradient-to-br from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white pl-4 pr-5 py-3.5 md:py-4 rounded-full shadow-2xl shadow-emerald-500/50 transition-all group-hover:scale-105 ring-2 ring-white/40">
          <Sparkles className="h-6 w-6 md:h-7 md:w-7" strokeWidth={2.2} />
          <span className="font-semibold text-sm">AI Support</span>
        </span>
        {hasUnread && (
          <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-red-500 border-2 border-white" />
        )}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-emerald-100 max-h-[88vh] flex flex-col gap-0">
          {/* Header */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 text-white px-4 py-3 flex items-center gap-3">
            <div className="relative">
              <div className="h-10 w-10 rounded-full bg-white/20 grid place-items-center">
                <Bot className="h-5 w-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-400 border-2 border-emerald-700" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-white text-base font-semibold leading-tight">Sparsh — AI Support</DialogTitle>
              <DialogDescription className="text-white/85 text-[11px] leading-tight">
                Manas Sparsh Clinic • Replies in EN / हिंदी / Hinglish
              </DialogDescription>
            </div>
            <button
              onClick={startNew}
              className="text-white/80 hover:text-white p-1.5 rounded hover:bg-white/10"
              title="Start new chat"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          {/* Disclaimer ribbon */}
          <div className="bg-amber-50 border-b border-amber-100 px-4 py-2 flex items-start gap-2 text-[11px] text-amber-900">
            <AlertCircle className="h-3.5 w-3.5 mt-[1px] shrink-0 text-amber-600" />
            <div>
              <strong>This is not medical advice.</strong> For diagnosis or treatment, please consult our doctors.
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 py-3 bg-[#e8f3ec] bg-opacity-60"
            style={{
              backgroundImage:
                'radial-gradient(rgba(16,185,129,0.06) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
              minHeight: 360,
              maxHeight: '52vh',
            }}
          >
            <div className="space-y-3">
              {messages.map((m, i) => (
                <Bubble key={i} role={m.role} content={m.content} time={m.createdAt} errored={m.errored} />
              ))}
              {sending && (
                <Bubble role="assistant" typing />
              )}
            </div>
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && !sending && (
            <div className="px-3 py-2 border-t border-emerald-100 bg-white">
              <div className="text-[11px] text-emerald-700/70 mb-1.5 flex items-center gap-1">
                <Languages className="h-3 w-3" /> Try asking
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="shrink-0 text-[11px] bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-800 rounded-full px-3 py-1.5"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-emerald-100 bg-white p-3 flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send()
                }
              }}
              rows={1}
              placeholder="Type a message... (EN / हिंदी / Hinglish)"
              className="resize-none min-h-[40px] max-h-32 border-emerald-200 focus-visible:ring-emerald-500"
            />
            <Button
              onClick={() => send()}
              disabled={sending || !input.trim()}
              className="h-10 w-10 p-0 bg-gradient-to-br from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-full shrink-0"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>

          {/* CTA Footer */}
          <div className="border-t border-emerald-100 bg-white px-3 py-2 flex gap-2">
            <Link href="/book" className="flex-1">
              <Button size="sm" variant="outline" className="w-full h-8 border-emerald-200 text-emerald-800 text-xs">
                <Calendar className="h-3.5 w-3.5 mr-1.5" /> Book Appointment
              </Button>
            </Link>
            <a href={`tel:${CLINIC.phone}`} className="flex-1">
              <Button size="sm" variant="outline" className="w-full h-8 border-emerald-200 text-emerald-800 text-xs">
                <Phone className="h-3.5 w-3.5 mr-1.5" /> Call Clinic
              </Button>
            </a>
            <a href={waLink()} target="_blank" rel="noreferrer" className="flex-1">
              <Button size="sm" className="w-full h-8 bg-green-600 hover:bg-green-700 text-white text-xs">
                <MessageCircle className="h-3.5 w-3.5 mr-1.5" /> WhatsApp
              </Button>
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function Bubble({ role, content, time, typing, errored }) {
  const isUser = role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-end gap-2`}>
      {!isUser && (
        <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 grid place-items-center shrink-0">
          <Bot className="h-3.5 w-3.5 text-white" />
        </div>
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
          isUser
            ? 'bg-emerald-600 text-white rounded-br-md'
            : errored
              ? 'bg-amber-50 border border-amber-200 text-amber-900 rounded-bl-md'
              : 'bg-white border border-emerald-100 text-emerald-950 rounded-bl-md'
        }`}
      >
        {typing ? (
          <div className="flex gap-1 py-1.5 px-2">
            <Dot delay="0" />
            <Dot delay="0.15s" />
            <Dot delay="0.3s" />
          </div>
        ) : (
          <MessageBody text={content} />
        )}
        {time && !typing && (
          <div className={`text-[10px] mt-1 ${isUser ? 'text-emerald-100/80' : 'text-emerald-900/50'} text-right`}>
            {new Date(time).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
          </div>
        )}
      </div>
      {isUser && (
        <div className="h-7 w-7 rounded-full bg-emerald-200 grid place-items-center shrink-0">
          <User className="h-3.5 w-3.5 text-emerald-800" />
        </div>
      )}
    </div>
  )
}

function Dot({ delay }) {
  return (
    <span
      className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce inline-block"
      style={{ animationDelay: delay }}
    />
  )
}
