'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Brain, Menu, X, MessageCircle, Calendar } from 'lucide-react'
import { NAV, waLink } from '@/lib/clinic'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all ${
        scrolled ? 'glass border-b border-emerald-100 shadow-sm' : 'bg-white/40 backdrop-blur-sm'
      }`}
    >
      <div className="container mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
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
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`px-3 py-2 text-sm font-medium rounded-md transition ${
                isActive(n.href)
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-emerald-900/80 hover:text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <a href={waLink()} target="_blank" rel="noreferrer">
            <Button variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50">
              <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp
            </Button>
          </a>
          <Link href="/contact">
            <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft">
              <Calendar className="h-4 w-4 mr-2" /> Book Appointment
            </Button>
          </Link>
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
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-3 text-sm font-medium border-b border-emerald-50 last:border-0 ${
                  isActive(n.href) ? 'text-emerald-700' : 'text-emerald-900'
                }`}
              >
                {n.label}
              </Link>
            ))}
            <div className="flex gap-2 py-3">
              <a href={waLink()} target="_blank" rel="noreferrer" className="flex-1">
                <Button variant="outline" className="w-full border-emerald-200 text-emerald-700">
                  <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp
                </Button>
              </a>
              <Link href="/contact" onClick={() => setOpen(false)} className="flex-1">
                <Button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
                  <Calendar className="h-4 w-4 mr-2" /> Book
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
