import assert from 'node:assert/strict'
import {test} from 'node:test'
import {getTweetId} from '@repo/constants'

import {splitTweetText} from '../../../packages/frontend/src/components/tweet-text'
import {fetchTweet, isTweetMediaUrl} from '../app/lib/tweet'

const users = [
  {
    id: 'u1',
    name: 'Some One',
    username: 'someone',
    profile_image_url: 'https://pbs.twimg.com/profile_images/1/a_normal.jpg',
  },
]
const mp4 = (bit_rate: number) => ({
  content_type: 'video/mp4',
  url: `https://video.twimg.com/${bit_rate}.mp4`,
  bit_rate,
})

/** Answers like X's API, by post ID. */
function mockApi(posts: Record<string, object>) {
  return (async (input: URL) => {
    const body = posts[input.pathname.split('/').at(-1)!]
    return Response.json(body ?? {errors: [{title: 'Not Found Error'}]}, {
      status: body ? 200 : 404,
    })
  }) as unknown as typeof fetch
}

const post = {
  data: {
    id: '10',
    author_id: 'u1',
    created_at: '2026-01-02T03:04:05.000Z',
    text: '@friend Q&amp;A: https://t.co/a https://t.co/q https://t.co/m',
    display_text_range: [8, 60],
    entities: {
      urls: [
        {url: 'https://t.co/a', expanded_url: 'https://example.com/a'},
        {url: 'https://t.co/q', expanded_url: 'https://x.com/other/status/9'},
        {
          url: 'https://t.co/m',
          expanded_url: 'https://x.com/someone/status/10/video/1',
          media_key: 'm2',
        },
      ],
    },
    attachments: {media_keys: ['m1', 'm2']},
    referenced_posts: [{type: 'quoted', id: '9'}],
  },
  includes: {
    users,
    media: [
      {
        media_key: 'm2',
        type: 'video',
        preview_image_url: 'https://pbs.twimg.com/still.jpg',
        variants: [
          {content_type: 'application/x-mpegURL', url: 'https://a/b.m3u8'},
          mp4(832_000),
          mp4(10_368_000),
          mp4(2_176_000),
        ],
      },
      {
        media_key: 'm1',
        type: 'photo',
        url: 'https://pbs.twimg.com/photo.jpg',
        alt_text: 'A photo',
      },
    ],
  },
}

test('copies a post with its media, in order and at a sensible size', async () => {
  const quoted = {
    data: {id: '9', author_id: 'u1', created_at: '2026-01-01', text: 'Quoted'},
    includes: {users},
  }
  const tweet = await fetchTweet('10', 't', mockApi({10: post, 9: quoted}))

  assert.equal(tweet.text, 'Q&A: https://example.com/a')
  assert.equal(tweet.url, 'https://x.com/someone/status/10')
  assert.match(tweet.author.avatarUrl ?? '', /a_200x200\.jpg$/)
  assert.deepEqual(tweet.media, [
    {
      kind: 'photo',
      imageUrl: 'https://pbs.twimg.com/photo.jpg',
      alt: 'A photo',
    },
    {
      kind: 'video',
      imageUrl: 'https://pbs.twimg.com/still.jpg',
      videoUrl: 'https://video.twimg.com/2176000.mp4',
      alt: undefined,
    },
  ])
  assert.equal(tweet.quoted?.text, 'Quoted')
})

test('uses all of a long post, and survives a deleted quote', async () => {
  const long = {
    ...post,
    data: {...post.data, note_post: {text: 'All of it, at last'}},
  }
  const tweet = await fetchTweet('10', 't', mockApi({10: long}))
  assert.equal(tweet.text, 'All of it, at last')
  assert.equal(tweet.quoted, undefined)
})

test('explains a missing post', async () => {
  await assert.rejects(fetchTweet('1', 't', mockApi({})), {status: 404})
})

test('reads the ID from links to posts only', () => {
  assert.equal(getTweetId('https://x.com/a/status/12?s=20'), '12')
  assert.equal(getTweetId('https://twitter.com/a/status/12/photo/1'), '12')
  assert.equal(getTweetId('https://x.com/i/web/status/12'), '12')
  assert.equal(getTweetId('https://x.com/a'), null)
  assert.equal(getTweetId('https://example.com/a/status/12'), null)
  assert.equal(getTweetId('nonsense'), null)
})

test('downloads media from X only', () => {
  assert.ok(isTweetMediaUrl('https://video.twimg.com/a.mp4'))
  assert.ok(!isTweetMediaUrl('http://video.twimg.com/a.mp4'))
  assert.ok(!isTweetMediaUrl('https://video.twimg.com.example.com/a.mp4'))
  assert.ok(!isTweetMediaUrl('https://example.com/?video.twimg.com'))
})

test('links names, topics and addresses in text, but not lookalikes', () => {
  const links = (text: string) =>
    splitTweetText(text).flatMap(({text, href}) => (href ? [[text, href]] : []))

  assert.deepEqual(links('Hi @you, read https://www.a.dev/b. #Café'), [
    ['@you', 'https://x.com/you'],
    ['a.dev/b', 'https://www.a.dev/b'],
    ['#Café', 'https://x.com/hashtag/Caf%C3%A9'],
  ])
  assert.deepEqual(links('me@example.com is #1 in C#'), [])
})
