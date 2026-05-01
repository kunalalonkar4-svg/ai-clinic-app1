import SiteLayout from '@/components/site/SiteLayout'
import Hero from '@/components/site/Hero'
import TrustBar from '@/components/site/TrustBar'
import DoctorsSection from '@/components/site/DoctorsSection'
import ServicesSection from '@/components/site/ServicesSection'
import WhyUs from '@/components/site/WhyUs'
import Testimonials from '@/components/site/Testimonials'
import ContactSection from '@/components/site/ContactSection'

export const metadata = {
  title: 'Manas Sparsh Clinic | Psychiatrist & Ayurveda in Chhindwara',
  description:
    'Compassionate psychiatric care & Ayurvedic wellness in Chhindwara by Dr. Tushar Talhan (MD Psychiatrist) and Dr. Gayatri Talhan (BAMS). Book your confidential appointment today.',
  alternates: { canonical: '/' },
}

const App = () => {
  return (
    <SiteLayout>
      <Hero />
      <TrustBar />
      <DoctorsSection />
      <ServicesSection />
      <WhyUs />
      <Testimonials />
      <ContactSection />
    </SiteLayout>
  )
}

export default App
