import type {PortableTextTypeComponentProps} from '@portabletext/react'
import {image} from '../image'
import {Video} from './video'

type TypeTalksValue = {
  talks?: TalkCardProps[] | null
}

export function TypeTalks(
  props: PortableTextTypeComponentProps<TypeTalksValue>,
) {
  const {talks} = props.value

  return (talks ?? []).map((talk) => <TalkCard key={talk._id} {...talk} />)
}

type TalkCardProps = {
  _id: string
  title: string | null
  link: string | null
  event: string | null
  eventDate: string | null
  location: string | null
  image: {
    asset: {
      _id: string
      altText?: string | null
    } | null
  } | null
  video: {
    url: string | null
  } | null
}

function TalkCard(props: TalkCardProps) {
  const {title, video, link, event, eventDate, location} = props
  const clickableLink = link ?? video?.url
  const poster = props.image?.asset
    ? image(props.image).width(1980).height(1080).url()
    : undefined
  const eventDescription = (
    <>
      <strong>{event}</strong> {eventDate ? `${eventDate}, ` : null}
      {location ?? 'Remote'}
    </>
  )

  return (
    <>
      {video?.url ? (
        <div className="aspect-video w-full overflow-hidden rounded-2xl">
          <Video url={video.url} title={title ?? ``} poster={poster} />
        </div>
      ) : poster ? (
        <img
          alt={props.image?.asset?.altText || ''}
          src={poster}
          width={1980}
          height={1080}
          loading="lazy"
          className="w-full rounded-2xl"
        />
      ) : null}
      <h3 className="mt-6 text-xl/8 font-medium tracking-tight text-gray-950 first:mt-0 last:mb-0 dark:text-white">
        {video?.url ? (
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block hover:bg-blue-500 hover:text-white"
          >
            {title}
          </a>
        ) : (
          <>{title}</>
        )}
      </h3>

      {event ? (
        <p className="mb-10 text-base/8 first:mt-0 last:mb-0">
          {clickableLink ? (
            <a
              href={clickableLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex gap-2"
            >
              {eventDescription}
            </a>
          ) : (
            eventDescription
          )}
        </p>
      ) : null}
    </>
  )
}
