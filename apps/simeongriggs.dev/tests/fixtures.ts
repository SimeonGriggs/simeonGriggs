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
      metadata: {lqip: 'data:image/png;base64,placeholder'},
    },
  },
}

export const article = {
  ...articleStub,
  seo: null,
  tableOfContents: [heading],
  content: [
    heading,
    block('body', 'normal', 'Body of the first article'),
    {
      _type: 'code',
      _key: 'code',
      language: 'typescript',
      // Long enough that React would normally send it after the page
      code: 'export const answer = 42\n'.repeat(100),
      highlightedLines: [],
    },
    {
      _type: 'image',
      _key: 'photo',
      // Leaves 600x600 of the original
      crop: {top: 0.25, bottom: 0, left: 0.25, right: 0.25},
      asset: {
        _id: 'image-0123456789abcdef0123456789abcdef01234567-1200x800-jpg',
        altText: 'Photo description',
      },
    },
    {
      _type: 'tweet',
      _key: 'tweet',
      url: 'https://x.com/someone/status/123',
      text: 'Thanks @friend, see https://example.com/',
      publishedAt: '2026-03-04T05:06:07.000Z',
      author: {name: 'Some One', handle: 'someone'},
      media: [
        {
          _type: 'tweetMedia',
          _key: 'media-0',
          kind: 'video',
          image: {
            asset: {
              _ref: 'image-0123456789abcdef0123456789abcdef01234567-1280x720-jpg',
            },
          },
          video: {
            asset: {_ref: 'file-0123456789abcdef0123456789abcdef01234567-mp4'},
          },
        },
      ],
      // Copied before quoted posts were left out
      quoted: {
        url: 'https://x.com/other/status/122',
        text: 'The post being quoted',
        author: {name: 'Other', handle: 'other'},
      },
    },
  ],
}

const withMark = (key: string, text: string, mark: object) => ({
  ...block(key, 'normal', text),
  markDefs: [{_key: 'mark', ...mark}],
  children: [{_type: 'span', _key: `${key}-0`, text, marks: ['mark']}],
})

const splitHeading = {
  ...block('split', 'h2', ''),
  children: ['Using ', 'useEffect', ' well'].map((text, i) => ({
    _type: 'span',
    _key: `split-${i}`,
    text,
    marks: i === 1 ? ['code'] : [],
  })),
}

export const seoArticle = {
  ...article,
  _id: 'article-3',
  slug: {current: 'seo-article'},
  seo: {seoTitle: 'Title for search', seoDescription: 'Description for search'},
}

/** What a preview can contain while an editor is part way through a post. */
export const unfinishedArticle = {
  ...article,
  _id: 'article-2',
  slug: {current: 'unfinished-article'},
  tableOfContents: [splitHeading, block('empty', 'h2', '')],
  content: [
    splitHeading,
    {_type: 'image', _key: 'image', asset: null},
    {_type: 'video', _key: 'video', url: null},
    {_type: 'tweet', _key: 'tweet'},
    {_type: 'tweet', _key: 'link', url: 'https://x.com/someone/status/9'},
    {_type: 'video', _key: 'bad-video', url: 'not a url'},
    {_type: 'gallery', _key: 'gallery', images: null},
    {
      _type: 'talks',
      _key: 'talks',
      talks: [{_id: 'talk', title: 'A bare talk'}],
    },
    withMark('no-href', 'Link without an address', {_type: 'link'}),
    withMark('no-slug', 'Link to a deleted post', {
      _type: 'reference',
      slug: null,
    }),
    withMark('good-link', 'Working link', {
      _type: 'link',
      href: 'https://example.com/',
    }),
    block('last', 'normal', 'Still here at the end'),
  ],
}

/** One of each document type the home page shows, newest first. */
export const home = [
  {
    _id: 'video-1',
    _type: 'youTubeVideo',
    title: 'First video',
    published: '2026-04-01',
    thumbnailUrl: 'https://i.ytimg.com/vi/abc/maxresdefault.jpg',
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
