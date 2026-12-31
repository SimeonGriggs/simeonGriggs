import {getTweetId, type TweetCopy, type TweetCopyMedia} from '@repo/constants'
import {z} from 'zod'

const API_URL = 'https://api.x.com/2/tweets/'
const MEDIA_HOSTS = new Set(['pbs.twimg.com', 'video.twimg.com'])
/** Roughly 720p, which is plenty at the width of an article. */
const MAX_BIT_RATE = 2_500_000

const entitiesZ = z.object({
  urls: z
    .array(
      z.object({
        url: z.string(),
        expanded_url: z.string().optional(),
        media_key: z.string().optional(),
      }),
    )
    .optional(),
})

const mediaZ = z.object({
  media_key: z.string(),
  type: z.string(),
  url: z.string().optional(),
  preview_image_url: z.string().optional(),
  alt_text: z.string().optional(),
  variants: z
    .array(
      z.object({
        content_type: z.string(),
        url: z.string(),
        bit_rate: z.number().optional(),
      }),
    )
    .optional(),
})

// Only what is used, so that X can add or change anything else
const responseZ = z.object({
  data: z
    .object({
      id: z.string(),
      text: z.string(),
      created_at: z.string(),
      author_id: z.string(),
      display_text_range: z.array(z.number()).optional(),
      entities: entitiesZ.optional(),
      note_post: z
        .object({text: z.string(), entities: entitiesZ.optional()})
        .optional(),
      attachments: z
        .object({media_keys: z.array(z.string()).optional()})
        .optional(),
      referenced_posts: z
        .array(z.object({id: z.string(), type: z.string()}))
        .optional(),
    })
    .optional(),
  includes: z
    .object({
      users: z
        .array(
          z.object({
            id: z.string(),
            name: z.string(),
            username: z.string(),
            profile_image_url: z.string().optional(),
          }),
        )
        .optional(),
      media: z.array(mediaZ).optional(),
    })
    .optional(),
})

type ApiResponse = z.infer<typeof responseZ>
type ApiPost = NonNullable<ApiResponse['data']>

/** An error whose message is meant for the editor in the Studio. */
export class TweetError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

function getText(post: ApiPost, quotedId?: string) {
  const long = post.note_post
  // Replies start with the names of everyone they reply to, which X hides
  const start = long ? 0 : (post.display_text_range?.[0] ?? 0)
  let text = [...(long?.text ?? post.text)].slice(start).join('')

  const urls = [...(post.entities?.urls ?? []), ...(long?.entities?.urls ?? [])]
  for (const {url, expanded_url: expanded = url, media_key} of urls) {
    // Attached media and quoted posts are shown below the text instead
    const isShownBelow =
      media_key ||
      /\/status\/\d+\/(photo|video)\/\d+$/.test(expanded) ||
      (quotedId && getTweetId(expanded) === quotedId)
    text = text.replaceAll(url, () => (isShownBelow ? '' : expanded))
  }

  return text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
    .trim()
}

function getMedia(media: z.infer<typeof mediaZ>): TweetCopyMedia[] {
  const alt = media.alt_text

  if (media.type === 'photo') {
    return media.url ? [{kind: 'photo', imageUrl: media.url, alt}] : []
  }

  const videos = (media.variants ?? [])
    .filter((variant) => variant.content_type === 'video/mp4')
    .sort((a, b) => (b.bit_rate ?? 0) - (a.bit_rate ?? 0))
  const video =
    videos.find(({bit_rate = 0}) => bit_rate <= MAX_BIT_RATE) ?? videos.at(-1)
  if (!video) return []

  return [
    {
      kind: media.type === 'animated_gif' ? 'gif' : 'video',
      imageUrl: media.preview_image_url,
      videoUrl: video.url,
      alt,
    },
  ]
}

function getQuotedId(post: ApiPost) {
  return post.referenced_posts?.find(({type}) => type === 'quoted')?.id
}

async function fetchPost(id: string, token: string, fetcher: typeof fetch) {
  const url = new URL(id, API_URL)
  url.search = new URLSearchParams({
    'post.fields':
      'attachments,created_at,display_text_range,entities,note_post,referenced_posts',
    expansions: 'author_id,attachments.media_keys',
    'user.fields': 'profile_image_url',
    'media.fields': 'alt_text,preview_image_url,type,url,variants',
  }).toString()

  const response = await fetcher(url, {
    headers: {Authorization: `Bearer ${token}`},
  })
  if (!response.ok && response.status !== 404) {
    console.error('X API error', response.status, await response.text())
    throw new TweetError(
      response.status === 401
        ? 'X did not accept the API token.'
        : response.status === 402
          ? 'The X developer account is out of credit.'
          : `X answered with an error (${response.status}).`,
      502,
    )
  }

  const {data, includes} = responseZ.parse(await response.json())
  const author = includes?.users?.find((user) => user.id === data?.author_id)
  if (!data || !author) {
    throw new TweetError('That post was deleted or is private.', 404)
  }

  const quotedId = getQuotedId(data)
  const copy: Omit<TweetCopy, 'quoted'> = {
    url: `https://x.com/${author.username}/status/${data.id}`,
    text: getText(data, quotedId),
    publishedAt: data.created_at,
    author: {
      name: author.name,
      handle: author.username,
      // The default is only 48 pixels wide
      avatarUrl: author.profile_image_url?.replace('_normal.', '_200x200.'),
    },
    // `includes` isn't in the order the author chose
    media: (data.attachments?.media_keys ?? []).flatMap((key) => {
      const media = includes?.media?.find((item) => item.media_key === key)
      return media ? getMedia(media) : []
    }),
  }
  return {copy, quotedId}
}

export async function fetchTweet(
  id: string,
  token: string,
  fetcher: typeof fetch = fetch,
): Promise<TweetCopy> {
  const {copy, quotedId} = await fetchPost(id, token, fetcher)
  if (!quotedId) return copy

  try {
    const quoted = await fetchPost(quotedId, token, fetcher)
    return {...copy, quoted: quoted.copy}
  } catch (error) {
    // The post still makes sense when the one it quotes is gone
    if (error instanceof TweetError && error.status === 404) return copy
    throw error
  }
}

/** Only X's own media servers, so this can't be used to reach other sites. */
export function isTweetMediaUrl(value: string) {
  if (!URL.canParse(value)) return false
  const {protocol, host} = new URL(value)
  return protocol === 'https:' && MEDIA_HOSTS.has(host)
}
