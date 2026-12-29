import type {PortableTextTypeComponentProps} from '@portabletext/react'
import {ContentImage} from '../components/content-image'

type TypeGalleryValue = {
  images?:
    | {
        _id: string
        url: string
        altText?: string | null
        description: string
      }[]
    | null
}

export function TypeGallery(
  props: PortableTextTypeComponentProps<TypeGalleryValue>,
) {
  const images = props.value.images ?? []

  return (
    <>
      {images.map((photo) => (
        <p key={photo._id} className="my-10 text-base/8 first:mt-0 last:mb-0">
          {photo.url ? (
            <a href={`${photo.url}?dl=1`} title="Click to Download">
              <ContentImage
                source={photo}
                assetId={photo._id}
                alt={photo.altText}
              />
            </a>
          ) : (
            <ContentImage
              source={photo}
              assetId={photo._id}
              alt={photo.altText}
            />
          )}

          {photo?.description ? (
            <small className="block px-4 text-center opacity-75">
              {photo.description}
            </small>
          ) : null}
        </p>
      ))}
    </>
  )
}
