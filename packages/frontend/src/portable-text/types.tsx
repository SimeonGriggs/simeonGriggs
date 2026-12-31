import type {PortableTextComponents} from '@portabletext/react'
import {ContentImage} from '../components/content-image'
import {TypeButton} from '../components/type-button'
import {TypeCodeSandbox} from '../components/codesandbox'
import TypeTldraw from '../components/tldraw'
import {TypeCode} from './types-code'
import {TypeGallery} from './types-gallery'
import {TypeTalks} from './types-talks'
import {TypeTweet} from './types-tweet'
import {TypeVideo} from './types-video'

export const typeComponents: Partial<PortableTextComponents> = {
  types: {
    // An image block has no asset until an editor chooses one
    image: ({value}) =>
      value.asset ? (
        <ContentImage
          source={value}
          assetId={value.asset._id}
          alt={value.asset.altText}
          crop={value.crop}
        />
      ) : null,
    gallery: TypeGallery,
    talks: TypeTalks,
    break: ({value}) => {
      switch (value.style) {
        case 'space':
          return <div className="my-8" />
        default:
          return <hr className="my-8 border-t border-gray-200" />
      }
    },
    code: TypeCode,
    tldraw: TypeTldraw,
    codeSandbox: TypeCodeSandbox,
    button: TypeButton,
    video: TypeVideo,
    tweet: TypeTweet,
  },
}
