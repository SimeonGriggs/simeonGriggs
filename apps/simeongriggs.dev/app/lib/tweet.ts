import type {TweetCopy, TweetCopyMedia} from '@repo/constants'
import {z} from 'zod'

// Free and unofficial. X's own API charges for every post it returns
const API_URL = 'https://api.fxtwitter.com/2/status/'
const MEDIA_HOSTS = new Set(['pbs.twimg.com', 'video.twimg.com'])
/** Roughly 720p, which is plenty at the width of an article. */
const MAX_BIT_RATE = 2_500_000

const mediaZ = z.object({
  type: z.string(),
  url: z.string(),
  thumbnail_url: z.string().nullish(),
  altText: z.string().nullish(),
  formats: z
    .array(
      z.object({
        url: z.string(),
        container: z.string().nullish(),
        bitrate: z.number().nullish(),
      }),
    )
    .nullish(),
})

// Only what is used, so that anything else can be added or changed
const postZ = z.object({
  url: z.string(),
  text: z.string(),
  created_timestamp: z.number(),
  author: z.object({
    name: z.string(),
    screen_name: z.string(),
    avatar_url: z.string().nullish(),
  }),
  media: z.object({all: z.array(mediaZ).nullish()}).nullish(),
})

const responseZ = z.object({
  // The quoted post may be deleted, or not come from X at all
  status: postZ.extend({quote: postZ.nullish().catch(null)}),
})

/** An error whose message is meant for the editor in the Studio. */
export class TweetError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

function getMedia(media: z.infer<typeof mediaZ>): TweetCopyMedia[] {
  const alt = media.altText ?? undefined

  if (media.type === 'photo') {
    // The original can be far bigger than an article needs
    const url = new URL(media.url)
    url.searchParams.set('name', 'large')
    return [{kind: 'photo', imageUrl: url.toString(), alt}]
  }
  if (media.type !== 'video' && media.type !== 'gif') return []

  const videos = (media.formats ?? [])
    .filter(({container}) => container === 'mp4')
    .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))
  const video =
    videos.find(({bitrate}) => (bitrate ?? 0) <= MAX_BIT_RATE) ?? videos.at(-1)

  return [
    {
      kind: media.type,
      imageUrl: media.thumbnail_url ?? undefined,
      videoUrl: video?.url ?? media.url,
      alt,
    },
  ]
}

function getCopy(post: z.infer<typeof postZ>): Omit<TweetCopy, 'quoted'> {
  return {
    url: post.url,
    text: post.text.trim(),
    publishedAt: new Date(post.created_timestamp * 1000).toISOString(),
    author: {
      name: post.author.name,
      handle: post.author.screen_name,
      avatarUrl: post.author.avatar_url ?? undefined,
    },
    media: (post.media?.all ?? []).flatMap(getMedia),
  }
}

export async function fetchTweet(
  id: string,
  fetcher: typeof fetch = fetch,
): Promise<TweetCopy> {
  const response = await fetcher(new URL(id, API_URL), {
    headers: {'User-Agent': 'Mozilla/5.0 (compatible; post-copier/1.0)'},
  })
  if (response.status === 404) {
    throw new TweetError('That post was deleted or is private.', 404)
  }
  if (!response.ok) {
    throw new TweetError(
      `FxTwitter, which reads posts from X, answered with an error (${response.status}).`,
      502,
    )
  }

  const {status} = responseZ.parse(await response.json())
  return {
    ...getCopy(status),
    ...(status.quote && {quoted: getCopy(status.quote)}),
  }
}

/** Only X's own media servers, so this can't be used to reach other sites. */
export function isTweetMediaUrl(value: string) {
  if (!URL.canParse(value)) return false
  const {protocol, host} = new URL(value)
  return protocol === 'https:' && MEDIA_HOSTS.has(host)
}
