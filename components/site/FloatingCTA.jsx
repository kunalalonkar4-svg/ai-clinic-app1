'use client'

import { useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { MessageCircle, CheckCircle2, Send, X } from 'lucide-react'
import { waLink, CLINIC } from '@/lib/clinic'

export default function FloatingCTA() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState('form') // form | success
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', concern: '' })
  const [autoReply, setAutoReply] = useState('')
  const [tag, setTag] = useState('new')

  const resetAndClose = () => {
    setOpen(false)
    setTimeout(() => {
      setStep('form')
      setForm({ name: '', phone: '', concern: '' })
      setAutoReply('')
    }, 300)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error('Please enter your name and phone number.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          message: form.concern,
          source: 'whatsapp-button',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setAutoReply(data.autoReply || '')
      setTag(data.tag || 'new')
      setStep('success')
    } catch (err) {
      toast.error(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const openWhatsApp = () => {
    const msg = `Hello Manas Sparsh Clinic, I want to book an appointment.\nName: ${form.name}\nPhone: ${form.phone}${
      form.concern ? `\nConcern: ${form.concern}` : ''
    }`
    window.open(waLink(msg), '_blank', 'noopener,noreferrer')
    setTimeout(resetAndClose, 400)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 group"
      >
        <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-25" />
        <span className="relative flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white pl-4 pr-5 py-3.5 md:py-4 rounded-full shadow-2xl shadow-green-500/40 transition-all group-hover:scale-105">
          <MessageCircle className="h-6 w-6 md:h-7 md:w-7" strokeWidth={2} />
          <span className="hidden sm:inline font-semibold text-sm">Chat on WhatsApp</span>
        </span>
      </button>

      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : resetAndClose())}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-emerald-100">
          {step === 'form' ? (
            <div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-5">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-white/20 grid place-items-center">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <DialogTitle className="text-white text-lg font-semibold">
                      Chat with Manas Sparsh
                    </DialogTitle>
                    <DialogDescription className="text-white/90 text-xs">
                      Typically replies in a few minutes
                    </DialogDescription>
                  </div>
                </div>
              </div>
              <form onSubmit={submit} className="p-5 space-y-3.5">
                <div>
                  <Label htmlFor="wa-name" className="text-emerald-900 text-sm">Your Name *</Label>
                  <Input
                    id="wa-name"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="wa-phone" className="text-emerald-900 text-sm">Phone Number *</Label>
                  <Input
                    id="wa-phone"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="wa-concern" className="text-emerald-900 text-sm">How can we help? (optional)</Label>
                  <Textarea
                    id="wa-concern"
                    rows={3}
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.concern}
                    onChange={(e) => setForm({ ...form, concern: e.target.value })}
                    placeholder="e.g. I'd like to discuss anxiety treatment"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white h-11 text-sm font-semibold"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {loading ? 'Sending...' : 'Start WhatsApp Chat'}
                </Button>
                <p className="text-[11px] text-emerald-900/60 text-center">
                  Your details are confidential and used only to assist you.
                </p>
              </form>
            </div>
          ) : (
            <div>
              <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white p-6 text-center">
                <div className="h-14 w-14 rounded-full bg-white/20 grid place-items-center mx-auto mb-3">
                  <CheckCircle2 className="h-8 w-8" strokeWidth={2.4} />
                </div>
                <DialogTitle className="text-white text-xl font-semibold">
                  {tag === 'follow-up' ? 'Welcome back!' : 'Thanks for contacting us!'}
                </DialogTitle>
                <DialogDescription className="text-white/90 text-sm mt-1">
                  Your request has been logged successfully.
                </DialogDescription>
              </div>
              <div className="p-6 space-y-4">
                <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
                  <p className="text-sm text-emerald-900 leading-relaxed">{autoReply}</p>
                </div>
                {tag === 'follow-up' && (
                  <div className="text-xs text-emerald-700 bg-emerald-50/60 border border-emerald-100 rounded-lg px-3 py-2 text-center">
                    ↻ Marked as <strong>follow-up</strong> — we recognise you, and will prioritise your message.
                  </div>
                )}
                <Button
                  onClick={openWhatsApp}
                  className="w-full bg-green-600 hover:bg-green-700 text-white h-11 font-semibold"
                >
                  <MessageCircle className="h-5 w-5 mr-2" /> Open WhatsApp Now
                </Button>
                <button
                  onClick={resetAndClose}
                  className="w-full text-xs text-emerald-700 hover:text-emerald-900"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
