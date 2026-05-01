import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Brain, MapPin, Phone, Clock, MessageCircle } from 'lucide-react'
import { CLINIC, NAV, waLink } from '@/lib/clinic'

export default function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-100">
      <div className="container mx-auto px-4 md:px-8 py-14 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-400 grid place-items-center">
              <Brain className="h-5 w-5 text-emerald-950" strokeWidth={2.4} />
            </div>
            <div>
              <div className="font-display text-xl font-semibold">Manas Sparsh Clinic</div>
              <div className="text-xs tracking-[0.18em] text-emerald-300 uppercase">Where Minds Find Peace</div>
            </div>
          </div>
          <p className="mt-4 text-sm text-emerald-200/80 max-w-md leading-relaxed">
            A premium mental-health and Ayurvedic wellness clinic in Chhindwara — led by
            Dr. Tushar Talhan (MD Psychiatrist) & Dr. Gayatri Talhan (BAMS).
          </p>
          <div className="mt-5 flex gap-2">
            <a href={`tel:${CLINIC.phone}`}>
              <Button size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold">
                <Phone className="h-4 w-4 mr-1.5" /> Call
              </Button>
            </a>
            <a href={waLink()} target="_blank" rel="noreferrer">
              <Button size="sm" variant="outline" className="border-emerald-400/40 bg-transparent text-emerald-100 hover:bg-emerald-900">
                <MessageCircle className="h-4 w-4 mr-1.5" /> WhatsApp
              </Button>
            </a>
          </div>
        </div>

        <div>
          <div className="font-semibold text-white mb-3">Quick Links</div>
          <ul className="space-y-2 text-sm text-emerald-200/80">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="font-semibold text-white mb-3">Reach Us</div>
          <div className="text-sm text-emerald-200/80 space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{CLINIC.shortAddress}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <a href={`tel:${CLINIC.phone}`} className="hover:text-white">{CLINIC.phoneDisplay}</a>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>2:30–5 PM & 6–8 PM</span>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-emerald-900/80">
        <div className="container mx-auto px-4 md:px-8 py-5 flex flex-col md:flex-row gap-2 items-center justify-between text-xs text-emerald-300/70">
          <div>© {new Date().getFullYear()} Manas Sparsh Clinic. All rights reserved.</div>
          <div>Crafted with care for better mental health in Chhindwara.</div>
        </div>
      </div>
    </footer>
  )
}
