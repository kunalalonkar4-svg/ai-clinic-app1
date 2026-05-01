'use client'

import { useState } from 'react'
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertOctagon, Phone, MessageCircle, Heart } from 'lucide-react'
import { CLINIC, waLink } from '@/lib/clinic'

const HELPLINES = [
  { name: 'iCall (TISS)', phone: '+919152987821', display: '+91 91529 87821', hours: 'Mon–Sat, 8 AM – 10 PM' },
  { name: 'Vandrevala Foundation', phone: '+918602662345', display: '1860-2662-345', hours: '24 × 7' },
  { name: 'Aasra Suicide Prevention', phone: '+919820466726', display: '+91 98204 66726', hours: '24 × 7' },
]

export default function EmergencyButton() {
  const [open, setOpen] = useState(false)

  function logEmergency() {
    fetch('/api/emergency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Anonymous (button click)',
        phone: 'unknown',
        message: 'Emergency button clicked from website',
      }),
    }).catch(() => {})
  }

  return (
    <>
      <button
        onClick={() => { setOpen(true); logEmergency() }}
        aria-label="Need help now"
        className="fixed top-1/2 -translate-y-1/2 right-0 z-30 group"
        title="Need help now"
      >
        <span className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white pl-3 pr-2.5 py-2 rounded-l-full shadow-2xl shadow-red-500/40 transition-all hover:pr-4">
          <AlertOctagon className="h-4 w-4 animate-pulse" />
          <span className="text-xs font-semibold whitespace-nowrap [writing-mode:vertical-rl] rotate-180 hidden md:block">
            Need Help Now
          </span>
          <span className="text-xs font-semibold md:hidden">SOS</span>
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-red-200">
          <div className="bg-gradient-to-br from-red-600 to-rose-600 text-white p-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-white/20 grid place-items-center">
                <Heart className="h-6 w-6 fill-white" />
              </div>
              <div>
                <DialogTitle className="text-white text-lg font-semibold">You are not alone</DialogTitle>
                <DialogDescription className="text-white/90 text-xs">
                  Please reach out — help is one tap away.
                </DialogDescription>
              </div>
            </div>
          </div>
          <div className="p-5 space-y-4">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900">
              If you or someone you know is in immediate danger, please call <strong>112</strong> (India national emergency) right away.
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Mental Health Helplines
              </div>
              {HELPLINES.map((h) => (
                <a
                  key={h.phone}
                  href={`tel:${h.phone}`}
                  className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-white hover:bg-emerald-50 p-3 transition"
                >
                  <div className="h-10 w-10 rounded-full bg-emerald-100 grid place-items-center shrink-0">
                    <Phone className="h-4 w-4 text-emerald-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-emerald-950 text-sm">{h.name}</div>
                    <div className="text-xs text-emerald-900/60">{h.display} · {h.hours}</div>
                  </div>
                  <Phone className="h-4 w-4 text-emerald-700" />
                </a>
              ))}

              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mt-4">
                Or contact us directly
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${CLINIC.phone}`}>
                  <Button className="w-full bg-emerald-700 hover:bg-emerald-800 text-white">
                    <Phone className="h-4 w-4 mr-1.5" /> Call Clinic
                  </Button>
                </a>
                <a
                  href={waLink('Hello, I need urgent help. Please respond.')}
                  target="_blank" rel="noreferrer"
                >
                  <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                    <MessageCircle className="h-4 w-4 mr-1.5" /> WhatsApp
                  </Button>
                </a>
              </div>
            </div>

            <p className="text-[11px] text-emerald-900/60 text-center pt-1">
              You matter. Reaching out is the bravest first step.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
