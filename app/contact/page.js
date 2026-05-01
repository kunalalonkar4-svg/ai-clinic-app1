import SiteLayout from '@/components/site/SiteLayout'
import PageHero from '@/components/site/PageHero'
import ContactSection from '@/components/site/ContactSection'

export const metadata = {
  title: 'Contact & Book Appointment | Manas Sparsh Clinic Chhindwara',
  description:
    'Book an appointment with Manas Sparsh Clinic in Chhindwara. Call +91 81097 90451 or WhatsApp us. Address: Parasia Road, Chhindwara, MP 480001.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Contact Us"
        title="Take the first step."
        highlight="We’ll walk with you."
        description="Reach out in whichever way feels easiest — call, WhatsApp, email or submit the form below. Every conversation stays 100% confidential."
      />
      <ContactSection compact />
    </SiteLayout>
  )
}
