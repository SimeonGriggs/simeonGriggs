import type {PropsWithChildren} from 'react'

import SanityImage from '../SanityImage'
type MobileProps = PropsWithChildren<{
  bannerImage: any
  alt: string
}>

export function Mobile(props: MobileProps) {
  const {bannerImage, alt} = props

  return (
    <div className="pointer-events-none absolute top-0 z-20 h-32 w-screen origin-top-left md:hidden">
      <SanityImage
        asset={bannerImage}
        width={800}
        height={260}
        loading="eager"
        className="absolute inset-0 block h-full object-cover md:hidden md:min-h-screen"
        alt={alt}
      />
    </div>
  )
}
