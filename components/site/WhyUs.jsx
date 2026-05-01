import { Badge } from '@/components/ui/badge'
import { WHY_US } from '@/lib/content'

export default function WhyUs() {
  return (
    <section id="why" className="py-20 md:py-28 bg-soft-mesh">
      <div className="container mx-auto px-4 md:px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative order-2 lg:order-1">
          <div className="rounded-[2rem] overflow-hidden border border-emerald-100 shadow-soft aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1611653449787-9ce2c70f1ab3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwxfHx0aGVyYXB5JTIwY291bnNlbGluZ3xlbnwwfHx8Z3JlZW58MTc3NzY1MzExMXww&ixlib=rb-4.1.0&q=85"
              alt="Professional therapy counseling session"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-4 md:-right-6 glass rounded-2xl border border-emerald-100 shadow-soft p-5 max-w-[260px]">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['T', 'G', 'M'].map((l, i) => (
                  <div key={i} className={`h-8 w-8 rounded-full grid place-items-center text-white text-xs font-semibold border-2 border-white ${
                    i === 0 ? 'bg-emerald-500' : i === 1 ? 'bg-sky-500' : 'bg-teal-500'
                  }`}>{l}</div>
                ))}
              </div>
              <div className="text-sm font-semibold text-emerald-900">Trusted by 2000+ patients</div>
            </div>
            <div className="text-xs text-emerald-900/70 mt-2">Across Chhindwara, Parasia, Pandhurna & nearby regions.</div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-3">Why Manas Sparsh</Badge>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-emerald-950">
            Healing you can <span className="text-gradient">actually feel.</span>
          </h2>
          <p className="mt-4 text-emerald-900/70 max-w-xl">
            Mental health isn’t a one-size formula. We combine the precision of modern psychiatry with
            the wisdom of Ayurveda to build a care plan that truly fits you.
          </p>
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            {WHY_US.map((w) => (
              <div key={w.title} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-soft">
                <div className="h-10 w-10 rounded-lg bg-emerald-50 grid place-items-center">
                  <w.icon className="h-5 w-5 text-emerald-700" />
                </div>
                <div className="mt-3 font-semibold text-emerald-950">{w.title}</div>
                <div className="text-sm text-emerald-900/70 mt-1">{w.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
