import { Badge } from '@/components/ui/badge'

export default function PageHero({ eyebrow, title, highlight, description }) {
  return (
    <section className="relative pt-28 md:pt-36 pb-14 md:pb-20 bg-hero-gradient overflow-hidden">
      <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="container mx-auto px-4 md:px-8 relative">
        <div className="max-w-3xl mx-auto text-center">
          {eyebrow && (
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0 mb-4">
              {eyebrow}
            </Badge>
          )}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-emerald-950">
            {title} {highlight && <span className="text-gradient">{highlight}</span>}
          </h1>
          {description && (
            <p className="mt-5 text-lg text-emerald-900/70 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
