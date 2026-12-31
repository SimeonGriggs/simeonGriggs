const TWEET_HOSTS = new Set([
  'x.com',
  'www.x.com',
  'mobile.x.com',
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
])

/** A post as the website hands it to the Studio, with media still on X. */
export type TweetCopy = {
  url: string
  text: string
  publishedAt: string
  author: {name: string; handle: string; avatarUrl?: string}
  media: TweetCopyMedia[]
  quoted?: Omit<TweetCopy, 'quoted'>
}

export type TweetCopyMedia = {
  kind: 'photo' | 'video' | 'gif'
  /** The photo, or the still shown before a video plays. */
  imageUrl?: string
  videoUrl?: string
  alt?: string
}

/** The ID in a link to a post, or null if it links to anything else. */
export function getTweetId(url: string | null | undefined) {
  if (!url || !URL.canParse(url)) return null

  const {hostname, pathname} = new URL(url)
  if (!TWEET_HOSTS.has(hostname)) return null

  return (
    pathname.match(/^\/(?:i\/web|\w+)\/status\/(\d{1,19})(?:\/|$)/)?.[1] ?? null
  )
}
