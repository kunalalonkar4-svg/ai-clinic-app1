import SiteLayout from '@/components/site/SiteLayout'
import PageHero from '@/components/site/PageHero'
import ServicesSection from '@/components/site/ServicesSection'
import ContactSection from '@/components/site/ContactSection'

export const metadata = {
  title: 'Our Services | Manas Sparsh Clinic — Psychiatry, Counseling & Ayurveda',
  description:
    'Full-spectrum mental health services in Chhindwara: psychiatry, depression & anxiety treatment, de-addiction, neuropsychiatry, counseling, Ayurveda and child/adolescent care.',
  alternates: { canonical: '/services' },
}

export default function ServicesPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="What We Offer"
        title="Care tailored to every"
        highlight="mind & every stage."
        description="Whether you’re navigating everyday stress, a diagnosed condition or supporting a loved one — our full range of services is designed to meet you exactly where you are."
      />
      <ServicesSection detailed />
      <ContactSection compact />
    </SiteLayout>
  )
}
