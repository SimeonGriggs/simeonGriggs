import type {PortableTextTypeComponentProps} from '@portabletext/react'
import {Video} from './video'

type TypeVideoValue = {
  url?: string | null
  title?: string | null
}

export function TypeVideo(
  props: PortableTextTypeComponentProps<TypeVideoValue>,
) {
  if (!props.value.url) return null

  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl">
      <Video url={props.value.url} title={props.value.title ?? undefined} />
    </div>
  )
}
