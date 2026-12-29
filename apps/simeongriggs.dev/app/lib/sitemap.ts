import {removeTrailingSlash} from '~/lib/helpers'
import {escapeXml} from '~/lib/xml'
import type {CombinedStubs} from '~/types/stubs'

/** The home page and every listed article. Other documents link off the site. */
export function buildSitemap(documents: CombinedStubs, siteUrl: string) {
  const baseUrl = removeTrailingSlash(siteUrl)

  const articles = documents.flatMap((document) => {
    if (document._type !== 'article') return []

    const modified = new Date(document.updated ?? document.published ?? NaN)
    const lastmod = Number.isNaN(modified.getTime())
      ? ``
      : `<lastmod>${modified.toISOString().slice(0, 10)}</lastmod>`

    return [
      `<url><loc>${escapeXml(`${baseUrl}/${document.slug.current}`)}</loc>${lastmod}</url>`,
    ]
  })

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    `<url><loc>${escapeXml(baseUrl)}/</loc></url>`,
    ...articles,
    `</urlset>`,
  ].join('')
}
