import { MessageCircle } from 'lucide-react'
import { waLink } from '@/lib/clinic'

export default function FloatingCTA() {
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
