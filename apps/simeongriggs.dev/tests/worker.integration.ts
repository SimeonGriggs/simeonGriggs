import assert from 'node:assert/strict'
import {after, before, mock, test} from 'node:test'
import {PNG} from 'pngjs'
import {createTestHarness} from 'wrangler'

import {
  article,
  home,
  siteMeta,
  seoArticle,
  unfinishedArticle,
} from './fixtures'

/**
 * Runs the production build in the Workers runtime, with Sanity replaced by
 * fixtures. Needs no network access or credentials, but run `build` first.
 */
const server = createTestHarness({
  workers: [
    {
      configPath: new URL('../build/server/wrangler.json', import.meta.url),
      vars: {
        VITE_SANITY_PROJECT_ID: 'testproject',
        VITE_SANITY_DATASET: 'test',
        SANITY_READ_TOKEN: 'test',
      },
    },
  ],
})

/** Answers a query the way Sanity would, or undefined if it isn't mocked. */
function answerQuery(url: URL) {
  const query = url.searchParams.get('query') ?? ''
  const param = (name: string) =>
    JSON.parse(url.searchParams.get(`$${name}`) ?? 'null')

  if (query.includes('_id == "siteMeta"')) return siteMeta
  if (query.includes('"externalArticle"')) return home
  if (query.includes('defined(image.asset)')) return article.image
  if (query.includes('slug.current == $slug')) {
    return (
      [article, seoArticle, unfinishedArticle].find(
        ({slug}) => slug.current === param('slug'),
      ) ?? null
    )
  }
  if (query.includes('_id == $id')) {
    return param('id') === article._id ? {...article, image: null} : null
  }
  return undefined
}

before(async () => {
  // The harness sends the Worker's outbound requests through Node's fetch.
  mock.method(
    globalThis,
    'fetch',
    async (input: RequestInfo, init?: RequestInit) => {
      const {method, url} = new Request(input, init)
      const result = new URL(url).hostname.endsWith('.sanity.io')
        ? answerQuery(new URL(url))
        : undefined
      if (result === undefined) {
        throw new Error(`Unexpected request: ${method} ${url}`)
      }
      return Response.json({result, ms: 1})
    },
  )
  await server.listen()
})

after(() => server.close())

test('home page lists every kind of content', async () => {
  const response = await server.fetch('/')
  assert.equal(response.status, 200)
  const html = await response.text()
  for (const {title} of home) assert.ok(html.includes(title), title)
  assert.ok(html.includes(`href="/${article.slug.current}"`))
  assert.match(html, /<title>Test site \| A site for tests<\/title>/)
})

test('article page renders its content and sharing metadata', async () => {
  const response = await server.fetch(`/${article.slug.current}`)
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.match(html, /<title>First article \| Test site<\/title>/)
  assert.match(html, /<h1[^>]*>First article<\/h1>/)
  assert.match(html, /id="s-heading"/)
  assert.ok(html.includes('Body of the first article'))
  assert.match(
    html,
    /property="og:image" content="[^"]*\/api\/og\?id=article-1/,
  )
})

test('custom SEO text replaces the title and summary in metadata only', async () => {
  const html = await (await server.fetch(`/${seoArticle.slug.current}`)).text()
  assert.match(html, /<title>Title for search \| Test site<\/title>/)
  assert.match(html, /property="og:title" content="Title for search \|/)
  for (const name of [
    'name="description"',
    'property="og:description"',
    'property="twitter:description"',
  ]) {
    assert.ok(html.includes(`${name} content="Description for search"`), name)
  }
  assert.match(html, /<h1[^>]*>First article<\/h1>/)
})

test('article images load lazily and reserve their cropped size', async () => {
  const html = await (await server.fetch(`/${article.slug.current}`)).text()
  const photo = html.match(/<img[^>]*alt="Photo description"[^>]*>/)?.[0] ?? ''
  assert.match(photo, /loading="lazy"/)
  assert.match(photo, /width="1000" height="1000"/)
})

test('posts from X need nothing from X, and no scripts', async () => {
  const response = await server.fetch(`/${article.slug.current}`)
  const html = await response.text()
  const post = html.match(/<figure[\s\S]*<\/figure>/)?.[0] ?? ''

  assert.match(post, /<a href="https:\/\/x\.com\/friend"[^>]*>@friend<\/a>/)
  assert.match(post, /<a href="https:\/\/example\.com\/"[^>]*>example\.com</)
  assert.ok(!post.includes('The post being quoted'))

  const video = post.match(/<video[^>]*>/)?.[0] ?? ''
  assert.match(video, /src="https:\/\/cdn\.sanity\.io\/files\/[^"]+\.mp4"/)
  assert.match(video, /preload="none"/)
  assert.match(video, /width="1000" height="563"/)

  assert.doesNotMatch(post, /twimg|<script|<iframe/)
  assert.match(
    response.headers.get('content-security-policy') ?? '',
    /media-src [^;]*https:\/\/cdn\.sanity\.io/,
  )
})

test('a post that is not copied yet is only a link', async () => {
  const response = await server.fetch(`/${unfinishedArticle.slug.current}`)
  assert.match(
    await response.text(),
    /<a href="https:\/\/x\.com\/someone\/status\/9"[^>]*>View this post on X</,
  )
})

test('only the Studio can copy posts through the website', async () => {
  const load = (query: string, origin: string) =>
    server.fetch(`/resource/tweet?${query}`, {headers: {origin}})

  const studio = await load('id=1', 'https://simeongriggs.sanity.studio')
  assert.equal(studio.status, 401)
  // Lets the Studio read the reason
  assert.equal(
    studio.headers.get('access-control-allow-origin'),
    'https://simeongriggs.sanity.studio',
  )

  const other = await load('id=1', 'https://example.com')
  assert.equal(other.status, 401)
  assert.equal(other.headers.get('access-control-allow-origin'), null)
})

test('code is highlighted in the page itself, without scripts', async () => {
  const html = await (await server.fetch(`/${article.slug.current}`)).text()
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? ''
  assert.match(main, /class="token keyword[^"]*"[^>]*>export</)
})

test('home page shows its banner and small video thumbnails', async () => {
  const html = await (await server.fetch('/')).text()
  assert.ok(html.includes('alt="Banner description"'))
  assert.ok(html.includes('url(data:image/png;base64,placeholder)'))
  assert.ok(html.includes('/vi_webp/abc/maxresdefault.webp 1280w'))
})

test('only links loaded ahead of a click are kept by the browser', async () => {
  const load = async (headers: Record<string, string>) => {
    const url = `/${article.slug.current}.data`
    const response = await server.fetch(url, {headers})
    assert.equal(response.status, 200)
    return response.headers.get('cache-control')
  }
  assert.equal(await load({'sec-purpose': 'prefetch'}), 'private, max-age=30')
  assert.equal(await load({}), null)
})

test('unfinished content does not stop an article from rendering', async () => {
  const response = await server.fetch(`/${unfinishedArticle.slug.current}`)
  assert.equal(response.status, 200)
  const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
  assert.ok(html.includes('A bare talk'))
  assert.ok(html.includes('Still here at the end'))
  assert.match(
    html,
    /<a [^>]*href="https:\/\/example\.com\/"[^>]*>Working link<\/a>/,
  )
  assert.doesNotMatch(html, /<a [^>]*>Link /)
})

test('table of contents shows whole headings and skips empty ones', async () => {
  const response = await server.fetch(`/${unfinishedArticle.slug.current}`)
  const html = await response.text()
  assert.match(html, /<a [^>]*#s-split"[^>]*>Using useEffect well<\/a>/)
  assert.doesNotMatch(html, /#s-empty"/)
})

test('unknown slugs return a 404', async () => {
  assert.equal((await server.fetch('/no-such-article')).status, 404)
})

test('feed contains articles only, linked to the public site', async () => {
  const response = await server.fetch('/feed.xml')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /xml/)
  const xml = await response.text()
  assert.equal(xml.match(/<item>/g)?.length, 1)
  assert.ok(xml.includes('First article'))
  assert.ok(xml.includes('https://example.com/first-article'))
})

test('theme toggle is remembered and flips each time', async () => {
  const toggle = async (cookie = '') => {
    const response = await server.fetch('/resource/toggle-theme', {
      method: 'POST',
      headers: {cookie},
    })
    const {themePreference} = (await response.json()) as {
      themePreference: string
    }
    const setCookie = response.headers.get('set-cookie') ?? ''
    return {themePreference, cookie: setCookie.split(';')[0]}
  }
  const first = await toggle()
  assert.equal(first.themePreference, 'dark')
  const page = await server.fetch('/', {headers: {cookie: first.cookie}})
  assert.match(await page.text(), /<body class="[^"]*\bdark /)
  assert.equal((await toggle(first.cookie)).themePreference, 'light')
})

test('social image renders the article as a 1200x630 PNG', async () => {
  const response = await server.fetch(`/api/og?id=${article._id}`)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'image/png')
  const png = PNG.sync.read(Buffer.from(await response.arrayBuffer()))
  assert.deepEqual([png.width, png.height], [1200, 630])
})

test('social image rejects drafts and unknown documents', async () => {
  assert.equal((await server.fetch('/api/og?id=drafts.article-1')).status, 400)
  assert.equal((await server.fetch('/api/og?id=../private')).status, 400)
  assert.equal((await server.fetch('/api/og?id=missing')).status, 404)
})
