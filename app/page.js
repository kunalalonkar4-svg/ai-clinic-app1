'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Toaster, toast } from 'sonner'
import {
  Brain,
  HeartPulse,
  Pill,
  Users,
  Sparkles,
  Stethoscope,
  Phone,
  MapPin,
  Clock,
  Mail,
  MessageCircle,
  Calendar,
  ShieldCheck,
  Award,
  GraduationCap,
  Leaf,
  Star,
  CheckCircle2,
  ChevronRight,
  Menu,
  X,
  Smile,
  Activity,
  BookOpen,
} from 'lucide-react'

const CLINIC = {
  name: 'Manas Sparsh Clinic',
  tagline: 'Where Minds Find Peace',
  phone: '+918109790451',
  phoneDisplay: '+91 81097 90451',
  whatsapp: '918109790451',
  email: 'manassparshclinic@gmail.com',
  address:
    'Central Avenue Complex, Near HP Petrol Pump, Beside Patanjali Showroom, Parasia Road, Chhindwara, Madhya Pradesh 480001',
  shortAddress: 'Parasia Road, Chhindwara, MP 480001',
  timings: [
    { day: 'Mon – Sat', time: '2:30 PM – 5:00 PM  &  6:00 PM – 8:00 PM' },
    { day: 'Sunday', time: 'By Appointment' },
  ],
  mapsEmbed:
    'https://www.google.com/maps?q=Parasia+Road+Chhindwara+Central+Avenue+Complex&output=embed',
  mapsLink:
    'https://www.google.com/maps/search/?api=1&query=Central+Avenue+Complex+Parasia+Road+Chhindwara',
}

const DOCTORS = [
  {
    name: 'Dr. Tushar Subhash Talhan',
    qualifications: 'MBBS, MD (Neuro Psychiatrist)',
    role: 'Consultant Psychiatrist & Neuropsychiatric Specialist',
    bio:
      'Dr. Tushar is a compassionate neuropsychiatrist dedicated to evidence-based mental healthcare. He specialises in mood disorders, anxiety, psychosis, addiction recovery and neurological-behavioural concerns, offering confidential, stigma-free treatment tailored to every individual.',
    expertise: [
      'Depression & Anxiety',
      'Bipolar & Mood Disorders',
      'Schizophrenia & Psychosis',
      'Addiction & De-addiction',
      'Neurological-Behavioural Issues',
      'Sleep & Stress Disorders',
    ],
    initials: 'TT',
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    name: 'Dr. Gayatri Tushar Talhan',
    qualifications: 'BAMS (Ayurveda)',
    role: 'Ayurveda Physician & Wellness Consultant',
    bio:
      'Dr. Gayatri blends traditional Ayurvedic wisdom with modern wellness care. She focuses on holistic healing — balancing body and mind through lifestyle counseling, Panchakarma-based therapies, and personalised Ayurvedic treatment plans that complement psychiatric care.',
    expertise: [
      'Holistic Mind-Body Care',
      'Stress & Lifestyle Disorders',
      'Panchakarma Therapies',
      'Women’s Wellness',
      'Sleep & Digestive Health',
      'Preventive Ayurveda',
    ],
    initials: 'GT',
    accent: 'from-sky-500 to-blue-500',
  },
]

const SERVICES = [
  {
    icon: Brain,
    title: 'Mental Health Care',
    desc: 'Comprehensive assessment and treatment for a wide range of mental health concerns in a safe, non-judgmental setting.',
    points: ['Personalised treatment plans', 'Confidential & stigma-free', 'Family involvement'],
  },
  {
    icon: Stethoscope,
    title: 'Psychiatry',
    desc: 'Expert psychiatric consultation, diagnosis and medication management by an experienced MD Neuro Psychiatrist.',
    points: ['Evidence-based therapy', 'Medication review', 'Follow-up care'],
  },
  {
    icon: HeartPulse,
    title: 'Depression & Anxiety',
    desc: 'Compassionate, modern treatment for depression, anxiety, panic attacks and persistent stress — helping you feel like yourself again.',
    points: ['CBT-informed counseling', 'Lifestyle guidance', 'Long-term wellness'],
  },
  {
    icon: Pill,
    title: 'Addiction & De-addiction',
    desc: 'Structured de-addiction program for alcohol, tobacco and substance use — with medical support and relapse-prevention counseling.',
    points: ['Detox support', 'Counseling & motivation', 'Family counseling'],
  },
  {
    icon: Activity,
    title: 'Neurological Issues',
    desc: 'Care for neuro-behavioural conditions including migraine, epilepsy-related mood issues, dementia & post-stroke mental health.',
    points: ['Neuropsychiatric evaluation', 'Coordinated care', 'Cognitive support'],
  },
  {
    icon: Users,
    title: 'Counseling',
    desc: 'One-on-one, couple and family counseling for relationships, grief, career stress, adolescent issues and emotional wellness.',
    points: ['Individual & couple therapy', 'Teen & student support', 'Grief & trauma care'],
  },
  {
    icon: Leaf,
    title: 'Ayurveda & Holistic Care',
    desc: 'Ayurvedic consultation and therapies that complement modern psychiatry — for deeper, sustained mind-body balance.',
    points: ['Personalised Ayurveda plans', 'Panchakarma guidance', 'Lifestyle & diet'],
  },
  {
    icon: Smile,
    title: 'Child & Adolescent',
    desc: 'Sensitive, age-appropriate support for children and teens dealing with behavioural, attention, exam stress or mood concerns.',
    points: ['ADHD & learning support', 'Exam stress', 'Behavioural therapy'],
  },
]

const TESTIMONIALS = [
  {
    name: 'Rahul S.',
    role: 'Chhindwara',
    text:
      'I came in feeling hopeless. Dr. Tushar listened without judgment and gave me a clear plan. Six months later, I feel like myself again.',
    rating: 5,
  },
  {
    name: 'Priya M.',
    role: 'Parasia',
    text:
      'The calm environment and the way the doctors explained everything to my family changed our whole approach. Truly grateful.',
    rating: 5,
  },
  {
    name: 'Amit K.',
    role: 'Chhindwara',
    text:
      'De-addiction was the hardest decision of my life. The team here made it human, safe and actually effective. Highly recommend.',
    rating: 5,
  },
  {
    name: 'Sneha R.',
    role: 'Pandhurna',
    text:
      'Dr. Gayatri’s Ayurvedic guidance alongside psychiatric care helped me sleep and eat normally again. Holistic care truly works.',
    rating: 5,
  },
]

const WHY_US = [
  { icon: ShieldCheck, title: '100% Confidential', desc: 'Your privacy and dignity are non-negotiable.' },
  { icon: Award, title: 'Qualified Specialists', desc: 'MD Psychiatrist + BAMS Ayurveda under one roof.' },
  { icon: HeartPulse, title: 'Compassion-First', desc: 'We listen deeply before we prescribe.' },
  { icon: Sparkles, title: 'Holistic Approach', desc: 'Modern psychiatry blended with Ayurveda.' },
]

const NAV = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Why Us', href: '#why' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
]

const waLink = (text) =>
  `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(
    text || 'Hello Manas Sparsh Clinic, I would like to book an appointment.'
  )}`

function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all ${
        scrolled ? 'glass border-b border-emerald-100 shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 grid place-items-center shadow-soft">
            <Brain className="h-5 w-5 text-white" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg md:text-xl font-semibold text-emerald-900">
              Manas Sparsh
            </div>
            <div className="text-[10px] md:text-xs tracking-[0.18em] text-emerald-700/80 uppercase">
              Clinic
            </div>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="px-3 py-2 text-sm font-medium text-emerald-900/80 hover:text-emerald-700 rounded-md hover:bg-emerald-50 transition"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <a href={waLink()} target="_blank" rel="noreferrer">
            <Button variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50">
              <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp
            </Button>
          </a>
          <a href="#contact">
            <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft">
              <Calendar className="h-4 w-4 mr-2" /> Book Appointment
            </Button>
          </a>
        </div>

        <button
          className="lg:hidden p-2 rounded-md hover:bg-emerald-50 text-emerald-800"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden glass border-t border-emerald-100">
          <div className="container mx-auto px-4 py-3 flex flex-col">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="px-3 py-3 text-sm font-medium text-emerald-900 border-b border-emerald-50 last:border-0"
              >
                {n.label}
              </a>
            ))}
            <div className="flex gap-2 py-3">
              <a href={waLink()} target="_blank" rel="noreferrer" className="flex-1">
                <Button variant="outline" className="w-full border-emerald-200 text-emerald-700">
                  <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp
                </Button>
              </a>
              <a href="#contact" onClick={() => setOpen(false)} className="flex-1">
                <Button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
                  <Calendar className="h-4 w-4 mr-2" /> Book
                </Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function Hero() {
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
            <a href="#contact">
              <Button size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft h-12 px-6 text-base">
                <Calendar className="h-5 w-5 mr-2" /> Book Appointment
              </Button>
            </a>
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

function TrustBar() {
  const items = [
    { icon: Stethoscope, label: 'MD Psychiatrist' },
    { icon: Leaf, label: 'BAMS Ayurveda' },
    { icon: ShieldCheck, label: 'Confidential Care' },
    { icon: Users, label: 'Family Counseling' },
    { icon: Award, label: '10+ Years Experience' },
  ]
  return (
    <section className="py-8 border-y border-emerald-100 bg-white">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-wrap justify-center items-center gap-x-10 gap-y-4">
          {items.map((it) => (
            <div key={it.label} className="flex items-center gap-2 text-emerald-800/80">
              <it.icon className="h-5 w-5 text-emerald-600" />
              <span className="text-sm font-medium">{it.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="py-20 md:py-28 bg-soft-mesh">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-3">
            Meet Our Doctors
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Compassionate experts, <span className="text-gradient">dedicated to you.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">
            A powerful pairing of modern neuropsychiatry and traditional Ayurveda — so every patient
            is cared for as a whole person, not just a diagnosis.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {DOCTORS.map((d) => (
            <Card key={d.name} className="border-emerald-100 overflow-hidden shadow-soft hover:shadow-lg transition-all duration-300 bg-white">
              <CardContent className="p-0">
                <div className={`h-24 bg-gradient-to-r ${d.accent} relative`}>
                  <div className="absolute -bottom-10 left-6 h-24 w-24 rounded-2xl bg-white border-4 border-white shadow-soft grid place-items-center">
                    <div className={`h-full w-full rounded-xl bg-gradient-to-br ${d.accent} grid place-items-center text-white font-display text-2xl font-semibold`}>
                      {d.initials}
                    </div>
                  </div>
                </div>
                <div className="pt-14 pb-6 px-6">
                  <h3 className="font-display text-xl font-semibold text-emerald-950">{d.name}</h3>
                  <div className="text-sm text-emerald-700 mt-1 font-medium">{d.qualifications}</div>
                  <div className="text-xs text-emerald-900/60 mt-0.5 uppercase tracking-wider">{d.role}</div>

                  <p className="text-sm text-emerald-900/75 mt-4 leading-relaxed">{d.bio}</p>

                  <Separator className="my-5 bg-emerald-100" />

                  <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-3">
                    Areas of Expertise
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {d.expertise.map((e) => (
                      <span key={e} className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-1 rounded-full">
                        {e}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex gap-2">
                    <a href="#contact" className="flex-1">
                      <Button className="w-full bg-emerald-700 hover:bg-emerald-800 text-white">
                        <Calendar className="h-4 w-4 mr-2" /> Book Consultation
                      </Button>
                    </a>
                    <a href={waLink(`Hello, I would like to consult ${d.name}.`)} target="_blank" rel="noreferrer">
                      <Button variant="outline" className="border-emerald-200 text-emerald-700">
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {[
            { icon: GraduationCap, title: 'Qualified', desc: 'MBBS, MD Neuro Psychiatry & BAMS Ayurveda' },
            { icon: Award, title: 'Experienced', desc: 'A decade of clinical mental-health practice' },
            { icon: ShieldCheck, title: 'Certified', desc: 'Registered practitioners, ethical care' },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-emerald-100 p-6 bg-white/70 shadow-soft">
              <c.icon className="h-8 w-8 text-emerald-600" />
              <div className="mt-3 font-display text-lg font-semibold text-emerald-950">{c.title}</div>
              <div className="text-sm text-emerald-900/70 mt-1">{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section id="services" className="py-20 md:py-28 bg-white relative">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100 border-0 mb-3">Our Services</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Care for every <span className="text-gradient">mind, every stage.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">
            From first conversations to long-term recovery — comprehensive mental-health and
            wellness services under one calm roof.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map((s) => (
            <Card
              key={s.title}
              className="group border-emerald-100 hover:border-emerald-300 hover:shadow-soft transition-all duration-300 bg-white relative overflow-hidden"
            >
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 grid place-items-center shadow-soft group-hover:scale-110 transition-transform">
                  <s.icon className="h-6 w-6 text-white" strokeWidth={2.2} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-emerald-950">{s.title}</h3>
                <p className="text-sm text-emerald-900/70 mt-2 leading-relaxed">{s.desc}</p>
                <ul className="mt-4 space-y-1.5">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-xs text-emerald-900/80">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-[1px]" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-emerald-50 group-hover:bg-emerald-100 transition-colors" />
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <a href="#contact">
            <Button size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft">
              Talk to a Specialist <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}

function WhyUs() {
  return (
    <section id="why" className="py-20 md:py-28 bg-soft-mesh">
      <div className="container mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative order-2 lg:order-1">
          <div className="rounded-[2rem] overflow-hidden border border-emerald-100 shadow-soft aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1611653449787-9ce2c70f1ab3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwxfHx0aGVyYXB5JTIwY291bnNlbGluZ3xlbnwwfHx8Z3JlZW58MTc3NzY1MzExMXww&ixlib=rb-4.1.0&q=85"
              alt="Professional therapy counseling session"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-4 md:-right-6 glass rounded-2xl border border-emerald-100 shadow-soft p-5 max-w-[260px]">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['T', 'G', 'M'].map((l, i) => (
                  <div key={i} className={`h-8 w-8 rounded-full grid place-items-center text-white text-xs font-semibold border-2 border-white ${
                    i === 0 ? 'bg-emerald-500' : i === 1 ? 'bg-sky-500' : 'bg-teal-500'
                  }`}>{l}</div>
                ))}
              </div>
              <div className="text-sm font-semibold text-emerald-900">Trusted by 2000+ patients</div>
            </div>
            <div className="text-xs text-emerald-900/70 mt-2">Across Chhindwara, Parasia, Pandhurna & nearby regions.</div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-3">Why Manas Sparsh</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Healing you can <span className="text-gradient">actually feel.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70 max-w-xl">
            Mental health isn’t a one-size formula. We combine the precision of modern psychiatry with
            the wisdom of Ayurveda to build a care plan that truly fits you.
          </p>
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            {WHY_US.map((w) => (
              <div key={w.title} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-soft">
                <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center">
                  <w.icon className="h-5 w-5 text-emerald-700" />
                </div>
                <div className="mt-3 font-semibold text-emerald-950">{w.title}</div>
                <div className="text-sm text-emerald-900/70 mt-1">{w.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section id="testimonials" className="py-20 md:py-28 bg-white">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100 border-0 mb-3">Patient Stories</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Real voices. <span className="text-gradient">Real transformations.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">Names changed for privacy. Stories shared with consent.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name} className="border-emerald-100 bg-gradient-to-br from-white to-emerald-50/40 shadow-soft">
              <CardContent className="p-6">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm text-emerald-900/80 leading-relaxed">“{t.text}”</p>
                <Separator className="my-4 bg-emerald-100" />
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white grid place-items-center text-sm font-semibold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-emerald-950">{t.name}</div>
                    <div className="text-xs text-emerald-900/60">{t.role}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    service: '',
    preferredTime: '',
    message: '',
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
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-3">Book Appointment</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Take the first step. <span className="text-gradient">We’ll walk with you.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">
            Share a few details and our team will confirm your appointment. Prefer to talk? Call or WhatsApp us directly.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3 border-emerald-100 shadow-soft bg-white">
            <CardContent className="p-6 md:p-8">
              <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="name" className="text-emerald-900">Full Name *</Label>
                  <Input
                    id="name"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-emerald-900">Phone *</Label>
                  <Input
                    id="phone"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-emerald-900">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="service" className="text-emerald-900">Service</Label>
                  <select
                    id="service"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select a service</option>
                    {SERVICES.map((s) => (
                      <option key={s.title} value={s.title}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="time" className="text-emerald-900">Preferred Time</Label>
                  <Input
                    id="time"
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.preferredTime}
                    onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                    placeholder="e.g. Tomorrow 3 PM"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="message" className="text-emerald-900">Message</Label>
                  <Textarea
                    id="message"
                    rows={4}
                    className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Briefly tell us how we can help (optional)"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft"
                  >
                    <Calendar className="h-5 w-5 mr-2" />
                    {loading ? 'Sending...' : 'Request Appointment'}
                  </Button>
                  <a
                    href={waLink(
                      `Hello Manas Sparsh Clinic, I'd like to book an appointment.\nName: ${form.name}\nService: ${form.service}\nPreferred: ${form.preferredTime}`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1"
                  >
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
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center shrink-0">
                    <MapPin className="h-5 w-5 text-emerald-700" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-emerald-900/60 font-semibold">Address</div>
                    <a href={CLINIC.mapsLink} target="_blank" rel="noreferrer" className="text-sm text-emerald-900 hover:text-emerald-700 leading-relaxed block mt-1">
                      {CLINIC.address}
                    </a>
                  </div>
                </div>
                <Separator className="bg-emerald-100" />
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center shrink-0">
                    <Phone className="h-5 w-5 text-emerald-700" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-emerald-900/60 font-semibold">Call</div>
                    <a href={`tel:${CLINIC.phone}`} className="text-sm font-semibold text-emerald-800 hover:text-emerald-600 block mt-1">
                      {CLINIC.phoneDisplay}
                    </a>
                  </div>
                </div>
                <Separator className="bg-emerald-100" />
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center shrink-0">
                    <Mail className="h-5 w-5 text-emerald-700" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-emerald-900/60 font-semibold">Email</div>
                    <a href={`mailto:${CLINIC.email}`} className="text-sm text-emerald-800 hover:text-emerald-600 block mt-1 break-all">
                      {CLINIC.email}
                    </a>
                  </div>
                </div>
                <Separator className="bg-emerald-100" />
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center shrink-0">
                    <Clock className="h-5 w-5 text-emerald-700" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-emerald-900/60 font-semibold">Timings</div>
                    {CLINIC.timings.map((t) => (
                      <div key={t.day} className="text-sm text-emerald-900 mt-1">
                        <span className="font-medium">{t.day}:</span> <span className="text-emerald-900/75">{t.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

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

function Footer() {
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
                <a href={n.href} className="hover:text-white">{n.label}</a>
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

function FloatingCTA() {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 h-14 w-14 md:h-16 md:w-16 rounded-full bg-green-500 hover:bg-green-600 text-white grid place-items-center shadow-2xl shadow-green-500/40 transition-all hover:scale-105"
    >
      <MessageCircle className="h-7 w-7 md:h-8 md:w-8" strokeWidth={2} />
      <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-white grid place-items-center">
        <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
      </span>
    </a>
  )
}

const App = () => {
  return (
    <main className="min-h-screen bg-white text-emerald-950">
      <Toaster position="top-center" richColors />
      <Navbar />
      <Hero />
      <TrustBar />
      <About />
      <Services />
      <WhyUs />
      <Testimonials />
      <Contact />
      <Footer />
      <FloatingCTA />
    </main>
  )
}

export default App
