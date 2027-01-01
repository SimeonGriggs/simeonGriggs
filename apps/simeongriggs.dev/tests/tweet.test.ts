import assert from 'node:assert/strict'
import {test} from 'node:test'
import {getTweetId} from '@repo/constants'

import {splitTweetText} from '../../../packages/frontend/src/components/tweet-text'
import {fetchTweet, isTweetMediaUrl} from '../app/lib/tweet'

const author = {
  name: 'Some One',
  screen_name: 'someone',
  avatar_url: 'https://pbs.twimg.com/profile_images/1/a_200x200.jpg',
}
const mp4 = (bitrate: number) => ({
  container: 'mp4',
  url: `https://video.twimg.com/${bitrate}.mp4`,
  bitrate,
})
const post = {
  url: 'https://x.com/someone/status/10',
  text: 'Q&A: https://example.com/a',
  created_timestamp: 1767323045,
  author,
  media: {
    all: [
      {
        type: 'photo',
        url: 'https://pbs.twimg.com/photo.jpg?name=orig',
        altText: 'A photo',
      },
      {
        type: 'video',
        url: 'https://video.twimg.com/10368000.mp4',
        thumbnail_url: 'https://pbs.twimg.com/still.jpg',
        formats: [
          {container: 'm3u8', url: 'https://video.twimg.com/list.m3u8'},
          mp4(832_000),
          mp4(10_368_000),
          mp4(2_176_000),
        ],
      },
    ],
  },
  quote: null as object | null,
}

const answer = (body: object, status = 200) =>
  (async () => Response.json(body, {status})) as unknown as typeof fetch

test('copies a post with its media, at a sensible size', async () => {
  const quote = {...post, text: 'Quoted', media: null}
  const tweet = await fetchTweet('10', answer({status: {...post, quote}}))

  assert.equal(tweet.text, 'Q&A: https://example.com/a')
  assert.equal(tweet.publishedAt, '2026-01-02T03:04:05.000Z')
  assert.equal(tweet.author.handle, 'someone')
  assert.deepEqual(tweet.media, [
    {
      kind: 'photo',
      imageUrl: 'https://pbs.twimg.com/photo.jpg?name=large',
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

test('copies a post without the quote when that is unavailable', async () => {
  const quote = {type: 'tombstone', reason: 'deleted'}
  const tweet = await fetchTweet('10', answer({status: {...post, quote}}))
  assert.equal(tweet.author.name, 'Some One')
  assert.equal(tweet.quoted, undefined)
})

test('explains a missing post and an outage', async () => {
  await assert.rejects(fetchTweet('1', answer({status: null}, 404)), {
    status: 404,
  })
  await assert.rejects(fetchTweet('1', answer({}, 500)), {status: 502})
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
