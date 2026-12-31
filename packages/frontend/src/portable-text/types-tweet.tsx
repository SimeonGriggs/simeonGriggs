import type {PortableTextTypeComponentProps} from '@portabletext/react'
import {SANITY_DATASET, SANITY_PROJECT_ID} from '@repo/constants'
import {stegaClean} from '@sanity/client/stega'
import {clsx} from 'clsx'

import {getAspectRatio} from '../components/content-image'
import {TweetText} from '../components/tweet-text'
import {image} from '../image'

type AssetField = {asset?: {_ref: string} | null} | null

type TweetMediaValue = {
  _key: string
  kind?: 'photo' | 'video' | 'gif' | null
  image?: AssetField
  video?: AssetField
  alt?: string | null
}

type TweetValue = {
  url?: string | null
  text?: string | null
  publishedAt?: string | null
  author?: {
    name?: string | null
    handle?: string | null
    avatar?: AssetField
  } | null
  media?: TweetMediaValue[] | null
}

type TypeTweetValue = TweetValue & {quoted?: TweetValue | null}

const WIDTH = 1000

/** File IDs hold everything in the address, such as `file-abc123-mp4`. */
function getFileUrl(field?: AssetField) {
  const [, hash, extension] =
    field?.asset?._ref.match(/^file-(\w+)-(\w+)$/) ?? []
  if (!hash) return null
  return `https://cdn.sanity.io/files/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${hash}.${extension}`
}

/**
 * A post from X, drawn from the copy saved in Sanity. It is plain HTML: nothing
 * is loaded from X, and video uses the browser's own player.
 */
export function TypeTweet({
  value,
}: PortableTextTypeComponentProps<TypeTweetValue>) {
  if (!value.url) return null

  // An editor can add the link before copying the post
  if (!value.text && !value.media?.length) {
    return (
      <p className="my-10 text-base/8 first:mt-0 last:mb-0">
        <a
          href={value.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-500 underline underline-offset-4 dark:text-blue-100"
        >
          View this post on X
        </a>
      </p>
    )
  }

  return (
    <TweetCard tweet={value} className="my-10 first:mt-0 last:mb-0">
      {value.quoted?.url ? (
        <TweetCard tweet={value.quoted} className="mt-4" />
      ) : null}
    </TweetCard>
  )
}

type TweetCardProps = {
  tweet: TweetValue
  className?: string
  children?: React.ReactNode
}

function TweetCard({tweet, className, children}: TweetCardProps) {
  const {url, text, publishedAt, author, media} = tweet
  const date = publishedAt?.split('T')[0]

  return (
    <figure
      className={clsx(
        'rounded-2xl border border-gray-200 p-4 text-gray-950 dark:border-gray-700 dark:text-white',
        className,
      )}
    >
      <figcaption className="flex items-center gap-3 text-sm/5">
        {author?.avatar?.asset ? (
          <img
            alt=""
            src={image(author.avatar).width(80).height(80).url()}
            width={40}
            height={40}
            loading="lazy"
            className="size-10 rounded-full"
          />
        ) : null}
        <span className="min-w-0 flex-1">
          <strong className="block truncate font-semibold">
            {author?.name}
          </strong>
          {author?.handle ? (
            <span className="block truncate text-gray-500 dark:text-gray-300">
              @{author.handle}
            </span>
          ) : null}
        </span>
        <a
          href={url ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 self-start text-gray-500 hover:underline dark:text-gray-300"
        >
          {date ? <time dateTime={publishedAt!}>{date}</time> : null}
          {date ? ' on X' : 'View on X'}
        </a>
      </figcaption>
      <blockquote cite={url ?? undefined}>
        {text ? (
          <p className="mt-3 text-base/7 whitespace-pre-line">
            <TweetText text={stegaClean(text)} />
          </p>
        ) : null}
        {media?.length ? <TweetMedia media={media} /> : null}
      </blockquote>
      {children}
    </figure>
  )
}

function TweetMedia({media}: {media: TweetMediaValue[]}) {
  const isGrid = media.length > 1

  return (
    <div
      className={clsx(
        'mt-3 overflow-hidden rounded-xl',
        isGrid && 'grid grid-cols-2 gap-0.5',
      )}
    >
      {media.map((item, index) => (
        <TweetMediaItem
          key={item._key}
          item={item}
          // Fills the row when there is an odd number
          className={clsx(
            'w-full',
            !isGrid && 'max-h-[80vh] object-contain',
            isGrid &&
              (index === 0 && media.length % 2
                ? 'col-span-2 aspect-video object-cover'
                : 'aspect-square object-cover'),
          )}
        />
      ))}
    </div>
  )
}

type TweetMediaItemProps = {item: TweetMediaValue; className: string}

function TweetMediaItem({item, className}: TweetMediaItemProps) {
  const still = item.image?.asset ? item.image : null
  const ratio = still?.asset ? getAspectRatio(still.asset._ref) : undefined
  const size = ratio
    ? {width: WIDTH, height: Math.round(WIDTH * ratio)}
    : undefined
  const src = still ? image(still).width(WIDTH).url() : undefined
  const video = item.kind === 'photo' ? null : getFileUrl(item.video)

  if (video) {
    return (
      // X doesn't share captions, so there are none to offer
      // react-doctor-disable-next-line react-doctor/media-has-caption
      <video
        {...size}
        controls
        playsInline
        loop={item.kind === 'gif'}
        preload="none"
        poster={src}
        src={video}
        aria-label={item.alt || 'Video from the post'}
        className={clsx(className, 'bg-black')}
      />
    )
  }

  return src ? (
    <img
      {...size}
      alt={item.alt || ''}
      src={src}
      loading="lazy"
      className={className}
    />
  ) : null
}
