import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Calendar, MessageCircle, GraduationCap, Award, ShieldCheck } from 'lucide-react'
import { DOCTORS } from '@/lib/content'
import { waLink } from '@/lib/clinic'

export default function DoctorsSection({ detailed = false }) {
  return (
    <section id="about" className="py-20 md:py-28 bg-soft-mesh">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-3">
            Meet Our Doctors
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Compassionate experts, <span className="text-gradient">dedicated to you.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70">
            A powerful pairing of modern neuropsychiatry and traditional Ayurveda — so every patient
            is cared for as a whole person, not just a diagnosis.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {DOCTORS.map((d) => (
            <Card key={d.name} className="border-emerald-100 overflow-hidden shadow-soft hover:shadow-lg transition-all duration-300 bg-white">
              <CardContent className="p-0">
                <div className={`h-24 bg-gradient-to-r ${d.accent} relative`}>
                  <div className="absolute -bottom-10 left-6 h-24 w-24 rounded-2xl bg-white border-4 border-white shadow-soft grid place-items-center">
                    <div className={`h-full w-full rounded-xl bg-gradient-to-br ${d.accent} grid place-items-center text-white font-display text-2xl font-semibold`}>
                      {d.initials}
                    </div>
                  </div>
                </div>
                <div className="pt-14 pb-6 px-6">
                  <h3 className="font-display text-xl font-semibold text-emerald-950">{d.name}</h3>
                  <div className="text-sm text-emerald-700 mt-1 font-medium">{d.qualifications}</div>
                  <div className="text-xs text-emerald-900/60 mt-0.5 uppercase tracking-wider">{d.role}</div>

                  <p className="text-sm text-emerald-900/75 mt-4 leading-relaxed">{detailed ? d.longBio : d.bio}</p>

                  <Separator className="my-5 bg-emerald-100" />

                  <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-3">
                    Areas of Expertise
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {d.expertise.map((e) => (
                      <span key={e} className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-1 rounded-full">
                        {e}
                      </span>
                    ))}
                  </div>

                  {detailed && (
                    <>
                      <div className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mt-5 mb-3">
                        Certifications
                      </div>
                      <ul className="space-y-1.5">
                        {d.certifications.map((c) => (
                          <li key={c} className="flex items-start gap-2 text-sm text-emerald-900/80">
                            <Award className="h-4 w-4 text-emerald-600 shrink-0 mt-[2px]" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  <div className="mt-6 flex gap-2">
                    <Link href="/contact" className="flex-1">
                      <Button className="w-full bg-emerald-700 hover:bg-emerald-800 text-white">
                        <Calendar className="h-4 w-4 mr-2" /> Book Consultation
                      </Button>
                    </Link>
                    <a href={waLink(`Hello, I would like to consult ${d.name}.`)} target="_blank" rel="noreferrer">
                      <Button variant="outline" className="border-emerald-200 text-emerald-700">
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {[
            { icon: GraduationCap, title: 'Qualified', desc: 'MBBS, MD Neuro Psychiatry & BAMS Ayurveda' },
            { icon: Award, title: 'Experienced', desc: 'A decade of clinical mental-health practice' },
            { icon: ShieldCheck, title: 'Certified', desc: 'Registered practitioners, ethical care' },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-emerald-100 p-6 bg-white/70 shadow-soft">
              <c.icon className="h-8 w-8 text-emerald-600" />
              <div className="mt-3 font-display text-lg font-semibold text-emerald-950">{c.title}</div>
              <div className="text-sm text-emerald-900/70 mt-1">{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
