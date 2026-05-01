export const CLINIC = {
  name: 'Manas Sparsh Clinic',
  tagline: 'Where Minds Find Peace',
  phone: '+918109790451',
  phoneDisplay: '+91 81097 90451',
  whatsapp: '918109790451',
  email: 'manassparshclinic@gmail.com',
  address:
    'Central Avenue Complex, Near HP Petrol Pump, Beside Patanjali Showroom, Parasia Road, Chhindwara, Madhya Pradesh 480001',
  shortAddress: 'Parasia Road, Chhindwara, MP 480001',
  timings: [
    { day: 'Mon – Sat', time: '2:30 PM – 5:00 PM  &  6:00 PM – 8:00 PM' },
    { day: 'Sunday', time: 'By Appointment' },
  ],
  mapsEmbed:
    'https://www.google.com/maps?q=Parasia+Road+Chhindwara+Central+Avenue+Complex&output=embed',
  mapsLink:
    'https://www.google.com/maps/search/?api=1&query=Central+Avenue+Complex+Parasia+Road+Chhindwara',
}

export const waLink = (text) =>
  `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(
    text || 'Hello Manas Sparsh Clinic, I would like to book an appointment.'
  )}`

export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Book', href: '/book' },
  { label: 'Contact', href: '/contact' },
]
