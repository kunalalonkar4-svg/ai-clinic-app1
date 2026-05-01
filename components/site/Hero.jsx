import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sparkles, Calendar, MessageCircle, ShieldCheck, Star,
} from 'lucide-react'
import { waLink } from '@/lib/clinic'

export default function Hero() {
  return (
    <section id="home" className="relative pt-28 md:pt-36 pb-16 md:pb-24 bg-hero-gradient overflow-hidden">
      <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="container mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-12 items-center relative">
        <div>
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-5">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Trusted Mental Health Care in Chhindwara
          </Badge>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-emerald-950">
            Where Minds Find <span className="text-gradient">Peace.</span>
            <br className="hidden md:block" />
            Where Healing <span className="text-gradient">Begins.</span>
          </h1>
          <p className="mt-6 text-lg text-emerald-900/70 max-w-xl leading-relaxed">
            At <strong>Manas Sparsh Clinic</strong>, we offer compassionate psychiatric care and
            holistic Ayurvedic wellness — so you can live lighter, calmer and fully alive. Confidential.
            Stigma-free. Evidence-based.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link href="/contact">
              <Button size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft h-12 px-6 text-base">
                <Calendar className="h-5 w-5 mr-2" /> Book Appointment
              </Button>
            </Link>
            <a href={waLink()} target="_blank" rel="noreferrer">
              <Button size="lg" variant="outline" className="h-12 px-6 text-base border-emerald-200 text-emerald-800 hover:bg-emerald-50">
                <MessageCircle className="h-5 w-5 mr-2" /> Chat on WhatsApp
              </Button>
            </a>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
            {[
              { k: '10+', v: 'Years Experience' },
              { k: '2000+', v: 'Lives Touched' },
              { k: '100%', v: 'Confidential' },
            ].map((s) => (
              <div key={s.v} className="rounded-xl bg-white/70 backdrop-blur border border-emerald-100 p-3 text-center shadow-soft">
                <div className="font-display text-2xl font-semibold text-emerald-800">{s.k}</div>
                <div className="text-xs text-emerald-900/70 mt-0.5">{s.v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="relative rounded-[2rem] overflow-hidden shadow-soft border border-emerald-100 aspect-[4/5] md:aspect-[5/6] animate-float">
            <img
              src="https://images.unsplash.com/photo-1640351663254-1aaef2380116?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwyfHxtaW5kZnVsbmVzcyUyMG1lZGl0YXRpb258ZW58MHx8fGdyZWVufDE3Nzc2NTMxMTF8MA&ixlib=rb-4.1.0&q=85"
              alt="Peaceful mindfulness meditation in nature"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/30 via-transparent to-transparent" />
          </div>

          <div className="absolute -left-4 md:-left-8 bottom-8 glass rounded-2xl border border-emerald-100 shadow-soft p-4 pr-5 flex items-center gap-3 max-w-[260px]">
            <div className="h-10 w-10 rounded-full bg-emerald-100 grid place-items-center">
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
            </div>
            <div>
              <div className="text-sm font-semibold text-emerald-900">Safe & Confidential</div>
              <div className="text-xs text-emerald-900/70">Your story stays with us.</div>
            </div>
          </div>

          <div className="absolute -right-3 md:-right-6 top-8 glass rounded-2xl border border-emerald-100 shadow-soft p-4 pr-5 flex items-center gap-3 max-w-[260px]">
            <div className="h-10 w-10 rounded-full bg-sky-100 grid place-items-center">
              <Star className="h-5 w-5 text-sky-600 fill-sky-500" />
            </div>
            <div>
              <div className="text-sm font-semibold text-emerald-900">Rated 4.9 / 5</div>
              <div className="text-xs text-emerald-900/70">by our patients</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
