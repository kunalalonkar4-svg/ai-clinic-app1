'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Toaster, toast } from 'sonner'
import {
  Stethoscope, Leaf, Users, Calendar, Clock, ChevronLeft, ChevronRight,
  CheckCircle2, MessageCircle, Phone, User, FileText, Loader2,
} from 'lucide-react'
import { CLINIC, waLink } from '@/lib/clinic'

const DOCTORS_UI = [
  {
    id: 'tushar',
    name: 'Dr. Tushar Subhash Talhan',
    qualifications: 'MBBS, MD Neuro Psychiatrist',
    icon: Stethoscope,
    accent: 'from-emerald-500 to-teal-500',
    tag: 'Psychiatry & Neuropsychiatry',
  },
  {
    id: 'gayatri',
    name: 'Dr. Gayatri Tushar Talhan',
    qualifications: 'BAMS, Ayurveda',
    icon: Leaf,
    accent: 'from-sky-500 to-blue-500',
    tag: 'Ayurveda & Holistic Wellness',
  },
  {
    id: 'any',
    name: 'Any Available Doctor',
    qualifications: 'First available slot',
    icon: Users,
    accent: 'from-gray-500 to-slate-600',
    tag: 'Fastest booking',
  },
]

function getNextDays(n = 14) {
  const out = []
  const today = new Date()
  for (let i = 0; i < n; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const dow = d.getDay() // 0 = Sun
    out.push({
      date: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      day: d.getDate(),
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      closed: dow === 0,
      isToday: i === 0,
    })
  }
  return out
}

export default function BookingFlow() {
  const [step, setStep] = useState(1) // 1 doctor, 2 date+slot, 3 details, 4 success
  const [doctor, setDoctor] = useState('any')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [slots, setSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', email: '', concern: '' })
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const days = useMemo(() => getNextDays(14), [])

  // auto-select first non-Sunday day
  useEffect(() => {
    if (!date) {
      const first = days.find((d) => !d.closed)
      if (first) setDate(first.date)
    }
  }, [days, date])

  // load slots whenever date or doctor changes (only while on step 2)
  useEffect(() => {
    if (!date) return
    let alive = true
    setSlotsLoading(true)
    setSlot('')
    fetch(`/api/bookings/slots?date=${date}&doctor=${doctor}`)
      .then((r) => r.json())
      .then((d) => { if (alive) setSlots(d.slots || []) })
      .catch(() => { if (alive) setSlots([]) })
      .finally(() => { if (alive) setSlotsLoading(false) })
    return () => { alive = false }
  }, [date, doctor])

  const selectedDoctor = DOCTORS_UI.find((d) => d.id === doctor)
  const selectedDay = days.find((d) => d.date === date)
  const selectedSlotObj = slots.find((s) => s.time === slot)

  function nextFromStep1() {
    if (!doctor) return toast.error('Please choose a doctor.')
    setStep(2)
  }
  function nextFromStep2() {
    if (!date) return toast.error('Please pick a date.')
    if (!slot) return toast.error('Please choose a time slot.')
    setStep(3)
  }

  async function submit() {
    if (!form.name.trim() || !form.phone.trim()) {
      return toast.error('Name and phone are required.')
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          doctorId: doctor,
          date, slot,
        }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Failed')
      setResult(d)
      setStep(4)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <Toaster position="top-center" richColors />

      {/* Stepper */}
      {step < 4 && (
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            {[
              { n: 1, label: 'Doctor' },
              { n: 2, label: 'Date & Time' },
              { n: 3, label: 'Your Details' },
            ].map((s, i) => (
              <div key={s.n} className="flex items-center flex-1 last:flex-none">
                <div className={`h-9 w-9 rounded-full grid place-items-center text-sm font-semibold shrink-0 transition ${
                  step >= s.n ? 'bg-emerald-600 text-white' : 'bg-white border-2 border-emerald-200 text-emerald-600'
                }`}>
                  {step > s.n ? <CheckCircle2 className="h-5 w-5" /> : s.n}
                </div>
                <div className="ml-2 text-xs sm:text-sm font-medium text-emerald-900 hidden sm:block">{s.label}</div>
                {i < 2 && (
                  <div className={`flex-1 h-0.5 mx-2 sm:mx-4 transition ${
                    step > s.n ? 'bg-emerald-600' : 'bg-emerald-100'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <Card className="border-emerald-100 shadow-soft bg-white">
        <CardContent className="p-6 md:p-8">

          {step === 1 && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-emerald-950">Choose your doctor</h2>
              <p className="text-sm text-emerald-900/70 mt-1">Pick the specialist who best fits your needs.</p>
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                {DOCTORS_UI.map((d) => {
                  const active = doctor === d.id
                  return (
                    <button
                      key={d.id}
                      onClick={() => setDoctor(d.id)}
                      className={`text-left rounded-2xl border-2 p-5 transition ${
                        active
                          ? 'border-emerald-500 bg-emerald-50/60 shadow-soft'
                          : 'border-emerald-100 hover:border-emerald-300 bg-white'
                      }`}
                    >
                      <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${d.accent} grid place-items-center mb-3`}>
                        <d.icon className="h-6 w-6 text-white" strokeWidth={2.2} />
                      </div>
                      <div className="font-semibold text-emerald-950">{d.name}</div>
                      <div className="text-xs text-emerald-700 mt-0.5">{d.qualifications}</div>
                      <Badge className="mt-3 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 text-xs">{d.tag}</Badge>
                    </button>
                  )
                })}
              </div>
              <div className="mt-8 flex justify-end">
                <Button onClick={nextFromStep1} size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  Continue <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <button onClick={() => setStep(1)} className="text-sm text-emerald-700 hover:text-emerald-900 mb-3 inline-flex items-center">
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </button>
              <h2 className="font-display text-2xl font-semibold text-emerald-950">Pick date & time</h2>
              <p className="text-sm text-emerald-900/70 mt-1">
                with <strong>{selectedDoctor?.name}</strong>. Timings: 2:30–5 PM & 6–8 PM.
              </p>

              {/* Date scroller */}
              <div className="mt-5">
                <Label className="text-emerald-900 text-sm mb-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Select a date
                </Label>
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                  {days.map((d) => {
                    const active = date === d.date
                    return (
                      <button
                        key={d.date}
                        disabled={d.closed}
                        onClick={() => setDate(d.date)}
                        className={`shrink-0 w-16 md:w-20 rounded-xl border-2 py-3 px-2 text-center transition ${
                          d.closed
                            ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed'
                            : active
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                              : 'border-emerald-100 hover:border-emerald-300 bg-white text-emerald-900'
                        }`}
                      >
                        <div className="text-[11px] font-medium uppercase tracking-wide opacity-80">{d.weekday}</div>
                        <div className="font-display text-xl font-semibold mt-0.5">{d.day}</div>
                        <div className="text-[10px] mt-0.5">{d.month}</div>
                        {d.closed && <div className="text-[9px] mt-0.5">Closed</div>}
                        {d.isToday && !d.closed && <div className="text-[9px] mt-0.5 text-emerald-600 font-semibold">Today</div>}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Slots */}
              <div className="mt-5">
                <Label className="text-emerald-900 text-sm mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Available slots
                </Label>
                {slotsLoading ? (
                  <div className="h-32 grid place-items-center text-emerald-700">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                ) : slots.length ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                    {slots.map((s) => {
                      const active = slot === s.time
                      return (
                        <button
                          key={s.time}
                          disabled={!s.available}
                          onClick={() => setSlot(s.time)}
                          className={`py-2.5 rounded-lg border-2 text-sm font-medium transition ${
                            !s.available
                              ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed line-through'
                              : active
                                ? 'border-emerald-500 bg-emerald-600 text-white'
                                : 'border-emerald-100 hover:border-emerald-400 bg-white text-emerald-900'
                          }`}
                        >
                          {s.label}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
                    Clinic is closed on this day. Please pick another date or WhatsApp us for a special appointment.
                  </div>
                )}
              </div>

              <div className="mt-8 flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)} className="border-emerald-200">
                  <ChevronLeft className="h-4 w-4 mr-1" /> Back
                </Button>
                <Button onClick={nextFromStep2} size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  Continue <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <button onClick={() => setStep(2)} className="text-sm text-emerald-700 hover:text-emerald-900 mb-3 inline-flex items-center">
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </button>
              <h2 className="font-display text-2xl font-semibold text-emerald-950">Your details</h2>
              <p className="text-sm text-emerald-900/70 mt-1">
                Almost done! Just a few details so we can confirm your visit.
              </p>

              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-100 p-4 grid sm:grid-cols-3 gap-3 text-sm">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold">Doctor</div>
                  <div className="text-emerald-950 font-medium">{selectedDoctor?.name}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold">Date</div>
                  <div className="text-emerald-950 font-medium">{selectedDay?.weekday}, {selectedDay?.day} {selectedDay?.month}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold">Time</div>
                  <div className="text-emerald-950 font-medium">{selectedSlotObj?.label}</div>
                </div>
              </div>

              <div className="mt-5 grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="bk-name" className="text-emerald-900">Full Name *</Label>
                  <Input id="bk-name" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500" required />
                </div>
                <div>
                  <Label htmlFor="bk-phone" className="text-emerald-900">Phone Number *</Label>
                  <Input id="bk-phone" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500" required />
                </div>
                <div>
                  <Label htmlFor="bk-email" className="text-emerald-900">Email (optional)</Label>
                  <Input id="bk-email" type="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500" />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="bk-concern" className="text-emerald-900">Problem / Concern</Label>
                  <Textarea id="bk-concern" rows={3} value={form.concern}
                    onChange={(e) => setForm({ ...form, concern: e.target.value })}
                    placeholder="Briefly describe what you’d like to discuss (optional, confidential)."
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500" />
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-between">
                <Button variant="outline" onClick={() => setStep(2)} className="border-emerald-200">
                  <ChevronLeft className="h-4 w-4 mr-1" /> Back
                </Button>
                <Button onClick={submit} disabled={submitting} size="lg"
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-5 w-5 mr-2" />}
                  Confirm Booking
                </Button>
              </div>
              <p className="text-xs text-emerald-900/60 mt-3 text-center sm:text-right">
                By booking, you agree your information stays strictly confidential.
              </p>
            </div>
          )}

          {step === 4 && result && (
            <div className="text-center py-6">
              <div className="h-16 w-16 rounded-full bg-emerald-100 grid place-items-center mx-auto">
                <CheckCircle2 className="h-9 w-9 text-emerald-700" strokeWidth={2.4} />
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-emerald-950 mt-4">
                Appointment Requested!
              </h2>
              <p className="text-emerald-900/70 mt-2 max-w-md mx-auto">
                {result.autoReply}
              </p>

              <div className="mt-6 max-w-md mx-auto rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 text-left">
                <div className="flex items-center justify-between">
                  <div className="text-xs uppercase tracking-wider text-emerald-700 font-semibold">Booking Reference</div>
                  <Badge className="bg-emerald-600 text-white">{result.bookingRef}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 text-emerald-600 mt-0.5" />
                    <div><div className="text-emerald-900/70 text-[11px]">Doctor</div><div className="text-emerald-950 font-medium">{result.doctorName}</div></div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-emerald-600 mt-0.5" />
                    <div><div className="text-emerald-900/70 text-[11px]">Date</div><div className="text-emerald-950 font-medium">{result.date}</div></div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-emerald-600 mt-0.5" />
                    <div><div className="text-emerald-900/70 text-[11px]">Time</div><div className="text-emerald-950 font-medium">{result.slotLabel}</div></div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 text-emerald-600 mt-0.5" />
                    <div><div className="text-emerald-900/70 text-[11px]">Clinic</div><div className="text-emerald-950 font-medium">{CLINIC.phoneDisplay}</div></div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
                {result.videoRoom && (
                  <a href={`https://meet.jit.si/${result.videoRoom}`} target="_blank" rel="noreferrer">
                    <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                      🎥 Online Consultation Link
                    </Button>
                  </a>
                )}
                <a href={waLink(
                  `Hello Manas Sparsh Clinic, I just booked an appointment.\nRef: ${result.bookingRef}\nName: ${form.name}\nDoctor: ${result.doctorName}\nDate: ${result.date} ${result.slotLabel}`
                )} target="_blank" rel="noreferrer">
                  <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white">
                    <MessageCircle className="h-5 w-5 mr-2" /> Confirm on WhatsApp
                  </Button>
                </a>
                <a href={`tel:${CLINIC.phone}`}>
                  <Button size="lg" variant="outline" className="border-emerald-200 text-emerald-800">
                    <Phone className="h-5 w-5 mr-2" /> Call Clinic
                  </Button>
                </a>
              </div>

              <div className="mt-6 text-xs text-emerald-900/60">
                A quick WhatsApp message to confirm helps us lock your slot faster.
              </div>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  )
}
