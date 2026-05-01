'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import {
  Calendar, MessageCircle, Mail, MapPin, Phone, Clock,
} from 'lucide-react'
import { CLINIC, waLink } from '@/lib/clinic'
import { SERVICES } from '@/lib/content'

export default function ContactSection({ compact = false }) {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', service: '', preferredTime: '', message: '',
  })
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.phone) {
      toast.error('Please enter your name and phone number.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      toast.success('Appointment request received! We will reach out shortly.')
      setForm({ name: '', phone: '', email: '', service: '', preferredTime: '', message: '' })
    } catch (err) {
      toast.error(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="py-20 md:py-28 bg-soft-mesh">
      <div className="container mx-auto px-4 md:px-8">
        {!compact && (
          <div className="max-w-2xl mx-auto text-center mb-14">
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-3">Book Appointment</Badge>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
              Take the first step. <span className="text-gradient">We’ll walk with you.</span>
            </h2>
            <p className="mt-4 text-emerald-900/70">
              Share a few details and our team will confirm your appointment. Prefer to talk? Call or WhatsApp us directly.
            </p>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3 border-emerald-100 shadow-soft bg-white">
            <CardContent className="p-6 md:p-8">
              <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="name" className="text-emerald-900">Full Name *</Label>
                  <Input id="name" className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name" required />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-emerald-900">Phone *</Label>
                  <Input id="phone" className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..." required />
                </div>
                <div>
                  <Label htmlFor="email" className="text-emerald-900">Email</Label>
                  <Input id="email" type="email" className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com" />
                </div>
                <div>
                  <Label htmlFor="service" className="text-emerald-900">Service</Label>
                  <select id="service" value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">Select a service</option>
                    {SERVICES.map((s) => (
                      <option key={s.title} value={s.title}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="time" className="text-emerald-900">Preferred Time</Label>
                  <Input id="time" className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                    placeholder="e.g. Tomorrow 3 PM" />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="message" className="text-emerald-900">Message</Label>
                  <Textarea id="message" rows={4} className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Briefly tell us how we can help (optional)" />
                </div>
                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 pt-2">
                  <Button type="submit" disabled={loading} size="lg"
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft">
                    <Calendar className="h-5 w-5 mr-2" />
                    {loading ? 'Sending...' : 'Request Appointment'}
                  </Button>
                  <a href={waLink(
                    `Hello Manas Sparsh Clinic, I'd like to book an appointment.\nName: ${form.name}\nService: ${form.service}\nPreferred: ${form.preferredTime}`
                  )} target="_blank" rel="noreferrer" className="flex-1">
                    <Button type="button" size="lg" variant="outline" className="w-full border-emerald-200 text-emerald-800 hover:bg-emerald-50">
                      <MessageCircle className="h-5 w-5 mr-2" /> WhatsApp
                    </Button>
                  </a>
                </div>
                <p className="sm:col-span-2 text-xs text-emerald-900/60">
                  Your information is strictly confidential and used only for appointment coordination.
                </p>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <Card className="border-emerald-100 bg-white shadow-soft">
              <CardContent className="p-6 space-y-5">
                <ContactItem icon={MapPin} label="Address">
                  <a href={CLINIC.mapsLink} target="_blank" rel="noreferrer" className="text-sm text-emerald-900 hover:text-emerald-700 leading-relaxed block mt-1">
                    {CLINIC.address}
                  </a>
                </ContactItem>
                <Separator className="bg-emerald-100" />
                <ContactItem icon={Phone} label="Call">
                  <a href={`tel:${CLINIC.phone}`} className="text-sm font-semibold text-emerald-800 hover:text-emerald-600 block mt-1">
                    {CLINIC.phoneDisplay}
                  </a>
                </ContactItem>
                <Separator className="bg-emerald-100" />
                <ContactItem icon={Mail} label="Email">
                  <a href={`mailto:${CLINIC.email}`} className="text-sm text-emerald-800 hover:text-emerald-600 block mt-1 break-all">
                    {CLINIC.email}
                  </a>
                </ContactItem>
                <Separator className="bg-emerald-100" />
                <ContactItem icon={Clock} label="Timings">
                  {CLINIC.timings.map((t) => (
                    <div key={t.day} className="text-sm text-emerald-900 mt-1">
                      <span className="font-medium">{t.day}:</span>{' '}
                      <span className="text-emerald-900/75">{t.time}</span>
                    </div>
                  ))}
                </ContactItem>

                <a href={waLink()} target="_blank" rel="noreferrer" className="block">
                  <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                    <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp Us Now
                  </Button>
                </a>
              </CardContent>
            </Card>

            <Card className="border-emerald-100 bg-white shadow-soft overflow-hidden">
              <div className="h-56 w-full">
                <iframe
                  src={CLINIC.mapsEmbed}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Manas Sparsh Clinic Location"
                />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}

function ContactItem({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center shrink-0">
        <Icon className="h-5 w-5 text-emerald-700" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs uppercase tracking-wider text-emerald-900/60 font-semibold">{label}</div>
        {children}
      </div>
    </div>
  )
}
