import SiteLayout from '@/components/site/SiteLayout'
import PageHero from '@/components/site/PageHero'
import DoctorsSection from '@/components/site/DoctorsSection'
import WhyUs from '@/components/site/WhyUs'
import Testimonials from '@/components/site/Testimonials'

export const metadata = {
  title: 'About Us | Manas Sparsh Clinic — Psychiatrist & Ayurveda Doctors Chhindwara',
  description:
    'Meet Dr. Tushar Talhan (MBBS, MD Neuro Psychiatrist) and Dr. Gayatri Talhan (BAMS, Ayurveda) — the compassionate team behind Manas Sparsh Clinic in Chhindwara.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About Manas Sparsh"
        title="Minds are sacred."
        highlight="We treat them that way."
        description="Manas Sparsh Clinic was born from a simple belief — that mental health deserves the same respect, science and warmth as any other form of care. Two doctors. One philosophy. A sanctuary for healing in Chhindwara."
      />
      <DoctorsSection detailed />
      <WhyUs />
      <Testimonials />
    </SiteLayout>
  )
}
