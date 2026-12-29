import {SITE_URL} from '@repo/constants'

import {buildFeed} from '~/lib/feed'
import {getSanityClient} from '~/sanity/client.server'
import {HOME_QUERY, SITE_META_QUERY} from '~/sanity/queries'
import {siteMetaZ} from '~/types/siteMeta'
import {parseCombinedStubs} from '~/types/stubs'
import type {Route} from './+types/feed[.]xml'

export const loader = async ({context}: Route.LoaderArgs) => {
  const sanity = getSanityClient(context)

  const [documents, siteMeta] = await Promise.all([
    sanity.fetch(HOME_QUERY).then((result) => parseCombinedStubs(result)),
    sanity.fetch(SITE_META_QUERY).then((result) => siteMetaZ.parse(result)),
  ])

  return new Response(
    buildFeed(documents, siteMeta, siteMeta.siteUrl ?? SITE_URL.origin),
    {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  )
}
