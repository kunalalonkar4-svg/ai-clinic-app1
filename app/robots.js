export default function robots() {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'https://manassparshclinic.com'
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
