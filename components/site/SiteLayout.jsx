import Navbar from '@/components/site/Navbar'
import Footer from '@/components/site/Footer'
import FloatingCTA from '@/components/site/FloatingCTA'
import ChatBot from '@/components/site/ChatBot'
import EmergencyButton from '@/components/site/EmergencyButton'
import { Toaster } from 'sonner'

export default function SiteLayout({ children }) {
  return (
    <>
      <Toaster position="top-center" richColors />
      <Navbar />
      <main className="min-h-screen bg-white text-emerald-950">{children}</main>
      <Footer />
      <ChatBot />
      <FloatingCTA />
      <EmergencyButton />
    </>
  )
}
