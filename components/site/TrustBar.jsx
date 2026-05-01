import { Stethoscope, Leaf, ShieldCheck, Users, Award } from 'lucide-react'

export default function TrustBar() {
  const items = [
    { icon: Stethoscope, label: 'MD Psychiatrist' },
    { icon: Leaf, label: 'BAMS Ayurveda' },
    { icon: ShieldCheck, label: 'Confidential Care' },
    { icon: Users, label: 'Family Counseling' },
    { icon: Award, label: '10+ Years Experience' },
  ]
  return (
    <section className="py-8 border-y border-emerald-100 bg-white">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-wrap justify-center items-center gap-x-10 gap-y-4">
          {items.map((it) => (
            <div key={it.label} className="flex items-center gap-2 text-emerald-800/80">
              <it.icon className="h-5 w-5 text-emerald-600" />
              <span className="text-sm font-medium">{it.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
