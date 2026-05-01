import SiteLayout from '@/components/site/SiteLayout'
import PageHero from '@/components/site/PageHero'
import BookingFlow from '@/components/site/BookingFlow'

export const metadata = {
  title: 'Book Appointment | Manas Sparsh Clinic Chhindwara',
  description:
    'Book your appointment with Dr. Tushar Talhan (MD Psychiatrist) or Dr. Gayatri Talhan (BAMS) online. Pick your doctor, date & time in seconds.',
  alternates: { canonical: '/book' },
}

export default function BookPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Book Appointment"
        title="Your next step,"
        highlight="just 3 taps away."
        description="Pick your doctor, choose a time that works, and leave us a short note. We’ll confirm on WhatsApp within a few minutes."
      />
      <section className="py-12 md:py-16 bg-soft-mesh">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <BookingFlow />
        </div>
      </section>
    </SiteLayout>
  )
}
