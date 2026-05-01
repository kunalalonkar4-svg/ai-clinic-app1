import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Star } from 'lucide-react'
import { TESTIMONIALS } from '@/lib/content'

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 md:py-28 bg-white">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100 border-0 mb-3">Patient Stories</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Real voices. <span className="text-gradient">Real transformations.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">Names changed for privacy. Stories shared with consent.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name} className="border-emerald-100 bg-gradient-to-br from-white to-emerald-50/40 shadow-soft">
              <CardContent className="p-6">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm text-emerald-900/80 leading-relaxed">“{t.text}”</p>
                <Separator className="my-4 bg-emerald-100" />
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-white grid place-items-center text-sm font-semibold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-emerald-950">{t.name}</div>
                    <div className="text-xs text-emerald-900/60">{t.role}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
