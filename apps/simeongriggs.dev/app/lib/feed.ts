import {removeTrailingSlash} from '~/lib/helpers'
import {escapeXml} from '~/lib/xml'
import type {SiteMeta} from '~/types/siteMeta'
import type {CombinedStubs} from '~/types/stubs'

export function buildFeed(
  documents: CombinedStubs,
  siteMeta: Pick<SiteMeta, 'title' | 'description'>,
  siteUrl: string,
) {
  const baseUrl = removeTrailingSlash(siteUrl)

  const items = documents.flatMap((document) => {
    if (document._type !== 'article' || !document.title) return []

    // RSS dates are RFC 822, Sanity dates are ISO 8601
    const published = new Date(document.published ?? NaN)
    if (Number.isNaN(published.getTime())) return []

    const url = escapeXml(`${baseUrl}/${document.slug.current}`)

    return [
      `<item>`,
      `<title>${escapeXml(document.title)}</title>`,
      `<link>${url}</link>`,
      `<guid isPermaLink="true">${url}</guid>`,
      `<pubDate>${published.toUTCString()}</pubDate>`,
      document.summary
        ? `<description>${escapeXml(document.summary)}</description>`
        : ``,
      `</item>`,
    ].join('')
  })

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:sy="http://purl.org/rss/1.0/modules/syndication/">`,
    `<channel>`,
    `<title>${escapeXml(siteMeta.title ?? '')}</title>`,
    `<description>${escapeXml(siteMeta.description ?? '')}</description>`,
    `<link>${escapeXml(baseUrl)}</link>`,
    `<atom:link href="${escapeXml(baseUrl)}/feed.xml" rel="self" type="application/rss+xml" />`,
    `<language>en</language>`,
    `<sy:updatePeriod>daily</sy:updatePeriod>`,
    ...items,
    `</channel>`,
    `</rss>`,
  ].join('')
}
