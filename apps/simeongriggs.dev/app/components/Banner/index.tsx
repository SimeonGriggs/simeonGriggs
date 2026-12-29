import {useLocation, useRouteLoaderData} from 'react-router'

import {useSanityConfig} from '~/hooks/useSanityConfig'
import type {loader as homeLoader} from '~/routes/_website._index'
import type {loader as pageLoader} from '~/routes/_website.$slug'
import {urlFor} from '~/sanity/helpers'
import type {ArticleStub} from '~/types/stubs'

import {Desktop, DESKTOP_HEIGHT, DESKTOP_WIDTH} from './Desktop'
import {Mobile} from './Mobile'

export function Banner() {
  const sanity = useSanityConfig()
  const {pathname} = useLocation()
  const isHome = pathname === '/'
  const homeData = useRouteLoaderData<typeof homeLoader>(
    'routes/_website._index',
  )
  const pageData = useRouteLoaderData<typeof pageLoader>(
    'routes/_website.$slug',
  )

  let bannerImage: ArticleStub['image'] = null

  if (isHome && homeData) {
    bannerImage =
      homeData.data
        .filter((a) => a._type === 'article')
        .find((b) => Boolean(b.image && b.published))?.image ?? null
  } else if (pageData) {
    bannerImage = pageData?.article?.image ? pageData.article.image : null
  }

  if (!bannerImage) {
    return null
  }

  const alt = bannerImage?.asset?.altText ? bannerImage.asset.altText : ``

  return (
    <>
      {/* No-nonsense mobile image */}
      <Mobile bannerImage={bannerImage} alt={alt} />

      {/* All-nonsense image on desktop */}
      <Desktop
        isHome={isHome}
        src={urlFor(bannerImage, sanity)
          .height(DESKTOP_HEIGHT)
          .width(DESKTOP_WIDTH)
          .auto('format')
          .quality(80)
          .toString()}
        blurHash={bannerImage.asset.metadata?.blurHash}
        alt={alt}
      />
    </>
  )
}
