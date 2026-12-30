import {PlayIcon} from '@heroicons/react/24/outline'
import getYouTubeID from 'get-youtube-id'

import {YouTubeThumbnail} from '../components/youtube-thumbnail'

function parseUrl(url: string) {
  try {
    return new URL(url)
  } catch {
    return null
  }
}

type VideoProps = {
  url: string
  title?: string
  poster?: string
}

export function Video(props: VideoProps) {
  const {url, title, poster} = props
  const urlCheck = parseUrl(url)

  if (!urlCheck) return null

  if (urlCheck.hostname === 'www.loom.com') {
    const loomId = urlCheck.pathname
      ? urlCheck.pathname.split('/').filter(Boolean).pop()
      : ``
    const loomEmbedUrl = `https://www.loom.com/embed/${loomId}`

    return (
      <div className="group relative aspect-video">
        {/* The URL is always loom.com, which the browser keeps apart from this site */}
        {/* react-doctor-disable-next-line react-doctor/iframe-missing-sandbox */}
        <iframe
          title={title ?? `Loom video`}
          loading="lazy"
          className="absolute top-0 left-0 h-full w-full"
          src={loomEmbedUrl}
          allowFullScreen
        />
      </div>
    )
  }

  const id = getYouTubeID(url)
  const thumbnail =
    poster ?? (id ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : null)

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative aspect-video"
    >
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-blue-500/50 text-white transition-colors duration-1000 group-hover:bg-blue-500/20">
        <PlayIcon className="h-auto w-1/6 transition-transform duration-250 group-hover:scale-125" />
      </div>
      {thumbnail ? (
        <YouTubeThumbnail
          src={thumbnail}
          alt={title ?? ``}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="h-full w-full object-cover"
        />
      ) : null}
    </a>
  )
}
