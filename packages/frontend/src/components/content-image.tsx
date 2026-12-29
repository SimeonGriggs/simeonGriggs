import {image} from '../image'

const WIDTH = 1000

type ContentImageProps = {
  /** An image field, or an image asset document. */
  source: Parameters<typeof image>[0]
  assetId: string
  alt?: string | null
  crop?: {top: number; bottom: number; left: number; right: number} | null
}

/**
 * Height divided by width. Asset IDs hold the original size, such as
 * `image-abc123-1200x800-jpg`.
 */
export function getAspectRatio(
  assetId: string,
  crop?: ContentImageProps['crop'],
) {
  const [, width, height] = assetId.match(/-(\d+)x(\d+)-/) ?? []
  if (!width || !height) return undefined

  const {top = 0, bottom = 0, left = 0, right = 0} = crop ?? {}
  return (
    (Number(height) * (1 - top - bottom)) / (Number(width) * (1 - left - right))
  )
}

/** Sets a size so that text doesn't jump down when the image arrives. */
export function ContentImage({source, assetId, alt, crop}: ContentImageProps) {
  const ratio = getAspectRatio(assetId, crop)

  return (
    <img
      alt={alt || ''}
      src={image(source).width(WIDTH).url()}
      width={ratio ? WIDTH : undefined}
      height={ratio ? Math.round(WIDTH * ratio) : undefined}
      loading="lazy"
      className="w-full rounded-2xl"
    />
  )
}
