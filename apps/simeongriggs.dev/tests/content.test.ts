import assert from 'node:assert/strict'
import {test} from 'node:test'

import {buildFeed} from '../app/lib/feed'
import {buildSitemap} from '../app/lib/sitemap'
import {sortArticles} from '../app/lib/sortArticles'
import {parseCombinedStubs} from '../app/types/stubs'

const article = {
  _id: 'a',
  _type: 'article',
  slug: {current: 'salt-and-vinegar'},
  title: 'Salt & <vinegar>',
  summary: 'Ends a CDATA block ]]> early',
  published: '2026-08-20',
  updated: null,
  image: null,
}

const video = {
  _id: 'v',
  _type: 'youTubeVideo',
  title: 'A video',
  published: '2026-09-01T10:00:00Z',
  thumbnailUrl: 'https://i.ytimg.com/vi/x/default.jpg',
  duration: 'PT1M',
  summary: 'About',
  link: 'https://www.youtube.com/watch?v=x',
}

test('keeps a video that has no description', () => {
  const [parsed] = parseCombinedStubs([{...video, summary: null}])
  assert.equal(parsed._id, 'v')
})

test('leaves out an invalid document and keeps the rest', (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const parsed = parseCombinedStubs([
    article,
    {...article, _id: 'no-slug', slug: null},
    null,
    video,
  ])

  assert.deepEqual(
    parsed.map((document) => document._id),
    ['a', 'v'],
  )
  assert.equal(log.mock.callCount(), 2)
})

test('keeps a document whose image has no asset', () => {
  const [parsed] = parseCombinedStubs([{...article, image: {asset: null}}])
  assert.ok(parsed._type === 'article')
  assert.equal(parsed.image, null)
})

test('sorts a list without any articles', () => {
  assert.deepEqual(
    sortArticles(parseCombinedStubs([video])).map((document) => document._id),
    ['v'],
  )
})

test('escapes feed text and writes RSS dates and IDs', () => {
  const feed = buildFeed(
    parseCombinedStubs([article, video, {...article, published: null}]),
    {title: 'Site & co', description: null},
    'https://example.com/',
  )

  assert.equal(feed.match(/<item>/g)?.length, 1)
  assert.match(feed, /<title>Site &amp; co<\/title>/)
  assert.match(feed, /<title>Salt &amp; &lt;vinegar&gt;<\/title>/)
  assert.match(feed, /<pubDate>Thu, 20 Aug 2026 00:00:00 GMT<\/pubDate>/)
  assert.match(
    feed,
    /<guid isPermaLink="true">https:\/\/example\.com\/salt-and-vinegar<\/guid>/,
  )
  assert.doesNotMatch(feed, /\]\]>/)
})

test('lists the home page and articles in the sitemap', () => {
  const sitemap = buildSitemap(
    parseCombinedStubs([{...article, updated: '2026-08-22'}, video]),
    'https://example.com',
  )

  assert.deepEqual(
    [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]),
    ['https://example.com/', 'https://example.com/salt-and-vinegar'],
  )
  assert.match(sitemap, /<lastmod>2026-08-22<\/lastmod>/)
})
