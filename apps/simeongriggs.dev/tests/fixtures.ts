export const siteMeta = {
  _id: 'siteMeta',
  author: 'Test author',
  bio: null,
  description: 'A site for tests',
  siteUrl: 'https://example.com',
  title: 'Test site',
}

const block = (key: string, style: string, text: string) => ({
  _type: 'block',
  _key: key,
  style,
  markDefs: [],
  children: [{_type: 'span', _key: `${key}-0`, text, marks: []}],
})

const heading = block('heading', 'h2', 'A heading')

const articleStub = {
  _id: 'article-1',
  _updatedAt: '2026-01-02T00:00:00Z',
  slug: {current: 'first-article'},
  title: 'First article',
  published: '2026-01-01',
  updated: null,
  summary: 'Summary of the first article',
  image: {
    asset: {
      _id: 'image-0123456789abcdef0123456789abcdef01234567-1200x800-jpg',
      _type: 'sanity.imageAsset',
      altText: 'Banner description',
      metadata: {blurHash: null},
    },
  },
}

export const article = {
  ...articleStub,
  tableOfContents: [heading],
  content: [heading, block('body', 'normal', 'Body of the first article')],
}

/** One of each document type the home page shows, newest first. */
export const home = [
  {
    _id: 'video-1',
    _type: 'youTubeVideo',
    title: 'First video',
    published: '2026-04-01',
    thumbnailUrl: 'https://example.com/thumbnail.jpg',
    duration: 'PT1M',
    summary: 'Summary of the video',
    link: 'https://www.youtube.com/watch?v=abc',
  },
  {
    _id: 'talk-1',
    _type: 'talk',
    slug: {current: 'first-talk'},
    title: 'First talk',
    published: '2026-03-01',
    updated: null,
    summary: 'Summary of the talk',
    image: null,
    event: 'A conference',
    link: 'https://example.com/talk',
  },
  {
    _id: 'external-1',
    _type: 'externalArticle',
    title: 'First external article',
    published: '2026-02-01',
    updated: null,
    summary: 'Summary of the external article',
    image: null,
    source: 'planetscale',
    url: 'https://example.com/external',
  },
  {...articleStub, _type: 'article'},
]
