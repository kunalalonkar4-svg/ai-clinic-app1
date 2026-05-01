import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import { SERVICES } from '@/lib/content'

export default function ServicesSection({ detailed = false }) {
  return (
    <section id="services" className="py-20 md:py-28 bg-white relative">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100 border-0 mb-3">Our Services</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Care for every <span className="text-gradient">mind, every stage.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">
            From first conversations to long-term recovery — comprehensive mental-health and
            wellness services under one calm roof.
          </p>
        </div>

        <div className={`grid ${detailed ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-5`}>
          {SERVICES.map((s) => (
            <Card
              key={s.title}
              className="group border-emerald-100 hover:border-emerald-300 hover:shadow-soft transition-all duration-300 bg-white relative overflow-hidden"
            >
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 grid place-items-center shadow-soft group-hover:scale-110 transition-transform">
                  <s.icon className="h-6 w-6 text-white" strokeWidth={2.2} />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-emerald-950">{s.title}</h3>
                <p className="text-sm text-emerald-900/70 mt-2 leading-relaxed">
                  {detailed ? s.detailed : s.desc}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-xs text-emerald-900/80">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-[1px]" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-emerald-50 group-hover:bg-emerald-100 transition-colors" />
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/contact">
            <Button size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft">
              Talk to a Specialist <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
