import {SITE_URL} from '@repo/constants'

import {buildSitemap} from '~/lib/sitemap'
import {getSanityClient} from '~/sanity/client.server'
import {HOME_QUERY} from '~/sanity/queries'
import {parseCombinedStubs} from '~/types/stubs'
import type {Route} from './+types/sitemap[.]xml'

export const loader = async ({context}: Route.LoaderArgs) => {
  const documents = await getSanityClient(context)
    .fetch(HOME_QUERY)
    .then((result) => parseCombinedStubs(result))

  return new Response(buildSitemap(documents, SITE_URL.origin), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
