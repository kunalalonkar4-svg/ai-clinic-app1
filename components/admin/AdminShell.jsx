'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Toaster, toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  LayoutDashboard, Calendar, Users, MessageSquare, LogIn, Lock,
  LogOut, RefreshCw, Bot, User,
} from 'lucide-react'

const MENU = [
  { href: '/admin',          label: 'Overview',     icon: LayoutDashboard },
  { href: '/admin/bookings', label: 'Bookings',     icon: Calendar },
  { href: '/admin/leads',    label: 'Leads',        icon: Users },
  { href: '/admin/patients', label: 'Patients',     icon: User },
  { href: '/admin/chats',    label: 'AI Chats',     icon: Bot },
]

export default function AdminShell({ children, onRefresh }) {
  const [authed, setAuthed] = useState(false)
  const [key, setKey] = useState('')
  const [checking, setChecking] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('msc_admin') : ''
    if (saved) {
      verifyKey(saved)
    }
  }, [])

  async function verifyKey(k) {
    setChecking(true)
    try {
      const r = await fetch('/api/admin/verify', { headers: { 'x-admin-key': k } })
      const d = await r.json()
      if (d.ok) {
        setAuthed(true)
        setKey(k)
        localStorage.setItem('msc_admin', k)
      } else {
        localStorage.removeItem('msc_admin')
        setAuthed(false)
      }
    } catch (e) {
      toast.error('Could not verify.')
    } finally {
      setChecking(false)
    }
  }

  function logout() {
    localStorage.removeItem('msc_admin')
    setAuthed(false)
    setKey('')
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-hero-gradient grid place-items-center p-4">
        <Toaster position="top-center" richColors />
        <Card className="w-full max-w-md shadow-soft border-emerald-100">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 grid place-items-center">
                <Lock className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-display text-xl font-semibold text-emerald-950">Admin Panel</div>
                <div className="text-xs text-emerald-700/70">Manas Sparsh Clinic</div>
              </div>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (key.trim()) verifyKey(key.trim()) }} className="space-y-4">
              <div>
                <Label htmlFor="key" className="text-emerald-900">Admin Password</Label>
                <Input id="key" type="password" value={key}
                  onChange={(e) => setKey(e.target.value)} placeholder="Enter password"
                  className="mt-1.5 border-emerald-200 focus-visible:ring-emerald-500" />
              </div>
              <Button type="submit" disabled={checking}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                <LogIn className="h-4 w-4 mr-2" /> {checking ? 'Verifying...' : 'Login'}
              </Button>
              <p className="text-xs text-emerald-900/60 text-center">
                Default password: <code className="bg-emerald-50 px-1.5 py-0.5 rounded">manas2025</code>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-soft-mesh">
      <Toaster position="top-center" richColors />
      {/* Top bar */}
      <header className="sticky top-0 z-30 glass border-b border-emerald-100">
        <div className="container mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500 grid place-items-center">
              <LayoutDashboard className="h-4 w-4 text-white" />
            </div>
            <div>
              <div className="font-display font-semibold text-emerald-950 leading-tight">Admin</div>
              <div className="text-[10px] uppercase tracking-wider text-emerald-700/70">Manas Sparsh</div>
            </div>
          </div>
          <div className="flex gap-2">
            {onRefresh && (
              <Button onClick={onRefresh} variant="outline" size="sm" className="border-emerald-200">
                <RefreshCw className="h-4 w-4 mr-1.5" /> Refresh
              </Button>
            )}
            <Button onClick={logout} variant="outline" size="sm" className="border-emerald-200">
              <LogOut className="h-4 w-4 mr-1.5" /> Logout
            </Button>
          </div>
        </div>
        {/* Tab nav */}
        <div className="container mx-auto px-4 md:px-8">
          <nav className="flex gap-1 overflow-x-auto -mb-px">
            {MENU.map((m) => {
              const active = m.href === '/admin' ? pathname === '/admin' : pathname.startsWith(m.href)
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition ${
                    active
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-emerald-900/60 hover:text-emerald-800 hover:border-emerald-200'
                  }`}
                >
                  <m.icon className="h-4 w-4" />
                  {m.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 md:px-8 py-8">
        {typeof children === 'function' ? children({ adminKey: key }) : children}
      </div>
    </div>
  )
}
