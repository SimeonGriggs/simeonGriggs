import {DownloadIcon} from '@sanity/icons/Download'
import {
  getTweetId,
  LOCAL_URL,
  SITE_URL,
  type TweetCopy,
  type TweetCopyMedia,
} from '@repo/constants'
import {createPreviewSecret} from '@sanity/preview-url-secret/create-secret'
import {urlSearchParamPreviewSecret} from '@sanity/preview-url-secret/constants'
import {Button, Card, Stack, Text} from '@sanity/ui'
import {useCallback, useState} from 'react'
import {
  isDev,
  type ObjectInputProps,
  type SanityClient,
  set,
  unset,
  useClient,
  useCurrentUser,
} from 'sanity'

type Status =
  | {type: 'idle'}
  | {type: 'working'; message: string}
  | {type: 'failed'; message: string}

/** Asks the website, because browsers can't read from X directly. */
async function askWebsite(secret: string, params: Record<string, string>) {
  const url = new URL('/resource/tweet', isDev ? LOCAL_URL : SITE_URL)
  url.search = new URLSearchParams({
    ...params,
    [urlSearchParamPreviewSecret]: secret,
  }).toString()

  const response = await fetch(url)
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.error ?? `The website answered ${response.status}.`)
  }
  return response
}

/** Moves a post's files into Sanity. The same file is only ever stored once. */
function createCopier(client: SanityClient, secret: string) {
  const upload = async (
    type: 'image' | 'file',
    url: string | undefined,
    post: string,
  ) => {
    if (!url) return undefined
    const file = await (await askWebsite(secret, {media: url})).blob()
    const asset = await client.assets.upload(type as 'image', file, {
      filename: new URL(url).pathname.split('/').pop(),
      contentType: file.type,
      source: {name: 'x', id: url, url: post},
    })
    return {_type: type, asset: {_type: 'reference', _ref: asset._id}}
  }

  const copyMedia = async (media: TweetCopyMedia, key: number, url: string) => {
    const [image, video] = await Promise.all([
      upload('image', media.imageUrl, url),
      upload('file', media.videoUrl, url),
    ])
    return {
      _type: 'tweetMedia',
      _key: `media-${key}`,
      kind: media.kind,
      ...(image && {image}),
      ...(video && {video}),
      ...(media.alt && {alt: media.alt}),
    }
  }

  return async ({url, text, publishedAt, author, media}: TweetCopy) => {
    const [avatar, files] = await Promise.all([
      upload('image', author.avatarUrl, url),
      Promise.all(media.map((item, i) => copyMedia(item, i, url))),
    ])
    return {
      url,
      text,
      publishedAt,
      author: {
        name: author.name,
        handle: author.handle,
        ...(avatar && {avatar}),
      },
      media: files,
    }
  }
}

/** The usual fields, with a button that fills them in from the link. */
export function TweetInput(props: ObjectInputProps) {
  const {onChange, readOnly, renderDefault, value} = props
  const client = useClient({apiVersion: '2025-02-19'})
  const user = useCurrentUser()
  const [status, setStatus] = useState<Status>({type: 'idle'})
  const id = getTweetId(value?.url)
  const isWorking = status.type === 'working'

  const handleCopy = useCallback(async () => {
    if (!id) return

    try {
      setStatus({type: 'working', message: 'Reading the post…'})
      const {secret} = await createPreviewSecret(
        client,
        'tweet-input',
        window.location.href,
        user?.id,
      )
      const response = await askWebsite(secret, {id})
      const tweet = (await response.json()) as TweetCopy

      setStatus({type: 'working', message: 'Saving photos and videos…'})
      const copy = createCopier(client, secret)
      const [post, quoted] = await Promise.all([
        copy(tweet),
        tweet.quoted ? copy(tweet.quoted) : undefined,
      ])

      onChange([
        ...Object.entries(post).map(([name, field]) => set(field, [name])),
        quoted ? set(quoted, ['quoted']) : unset(['quoted']),
      ])
      setStatus({type: 'idle'})
    } catch (error) {
      setStatus({
        type: 'failed',
        message: error instanceof Error ? error.message : String(error),
      })
    }
  }, [client, id, onChange, user?.id])

  return (
    <Stack gap={4}>
      {renderDefault(props)}
      <Button
        icon={DownloadIcon}
        mode="ghost"
        text={value?.text ? 'Copy the post again' : 'Copy the post'}
        disabled={!id || readOnly || isWorking}
        loading={isWorking}
        onClick={handleCopy}
      />
      {status.type === 'idle' ? null : (
        <Card
          border
          padding={3}
          radius={2}
          tone={status.type === 'failed' ? 'critical' : 'transparent'}
        >
          <Text size={1}>{status.message}</Text>
        </Card>
      )}
    </Stack>
  )
}
