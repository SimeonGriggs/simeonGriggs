import {useCallback, useState} from 'react'

type YouTubeThumbnailProps = {
  src: string
  alt: string
  sizes: string
  className?: string
}

/** WebP versions of a full size YouTube thumbnail, at a third of the size. */
export function getWebpThumbnails(src: string) {
  const id = src.match(
    /^https:\/\/i\.ytimg\.com\/vi\/([\w-]+)\/maxresdefault\.jpg$/,
  )?.[1]
  if (!id) return undefined

  const base = `https://i.ytimg.com/vi_webp/${id}`
  return {
    src: `${base}/maxresdefault.webp`,
    srcSet: `${base}/sddefault.webp 640w, ${base}/maxresdefault.webp 1280w`,
  }
}

/** YouTube has no WebP for some videos, so those go back to the JPEG. */
export function YouTubeThumbnail({
  src,
  alt,
  sizes,
  className,
}: YouTubeThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const webp = failedSrc === src ? undefined : getWebpThumbnails(src)

  // The image can fail before React is listening for errors
  const checkFailed = useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.currentSrc && img.complete && img.naturalWidth === 0) {
        setFailedSrc(src)
      }
    },
    [src],
  )

  return (
    <img
      ref={checkFailed}
      onError={() => setFailedSrc(src)}
      loading="lazy"
      alt={alt}
      sizes={webp ? sizes : undefined}
      srcSet={webp?.srcSet}
      src={webp?.src ?? src}
      className={className}
    />
  )
}
