import './globals.css'
import { Inter, Playfair_Display } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata = {
  title: 'Manas Sparsh Clinic | Mental Health, Psychiatry & Ayurveda — Chhindwara',
  description:
    'Manas Sparsh Clinic in Chhindwara offers expert psychiatric care, counseling, de-addiction, depression & anxiety treatment, and Ayurvedic wellness by Dr. Tushar Talhan (MD Psychiatrist) & Dr. Gayatri Talhan (BAMS, Ayurveda).',
  keywords: [
    'Manas Sparsh Clinic',
    'Psychiatrist Chhindwara',
    'Mental Health Chhindwara',
    'Depression Treatment',
    'Anxiety Treatment',
    'De-addiction Clinic',
    'Ayurveda Chhindwara',
    'Dr Tushar Talhan',
    'Dr Gayatri Talhan',
    'Counseling Chhindwara',
    'Neuro Psychiatrist',
  ],
  authors: [{ name: 'Manas Sparsh Clinic' }],
  openGraph: {
    title: 'Manas Sparsh Clinic — Where Minds Find Peace',
    description:
      'Compassionate psychiatric & Ayurvedic care in Chhindwara. Book your confidential appointment today.',
    type: 'website',
    locale: 'en_IN',
  },
  robots: { index: true, follow: true },
}

export const viewport = {
  themeColor: '#059669',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  )
}
