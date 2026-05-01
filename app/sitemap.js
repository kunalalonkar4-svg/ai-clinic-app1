export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'https://manassparshclinic.com'
  const routes = ['', '/about', '/services', '/contact']
  return routes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: r === '' ? 1 : 0.8,
  }))
}
