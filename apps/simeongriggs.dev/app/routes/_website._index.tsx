import {useLoaderData} from 'react-router'

import {Timeline} from '~/components/Timeline'
import {useRootLoaderData} from '~/hooks/useRootLoaderData'
import {skipContentReload} from '~/lib/revalidation'
import {sortArticles} from '~/lib/sortArticles'
import {fetchContent} from '~/sanity/content.server'
import {HOME_BANNER_QUERY, HOME_QUERY} from '~/sanity/queries'
import {optionalImageZ} from '~/types/image'
import {parseCombinedStubs} from '~/types/stubs'
import {components, Heading} from '@repo/frontend'
import {PortableText} from '@portabletext/react'
import type {Route} from './+types/_website._index'

export const handle = {id: `home`}

export const shouldRevalidate = skipContentReload

export const loader = async ({request, context}: Route.LoaderArgs) => {
  const [data, banner] = await Promise.all([
    fetchContent({request, context, query: HOME_QUERY}).then(
      parseCombinedStubs,
    ),
    fetchContent({request, context, query: HOME_BANNER_QUERY}).then((result) =>
      optionalImageZ.parse(result),
    ),
  ])

  return {data, banner}
}

export default function Index() {
  const {data} = useLoaderData<typeof loader>()
  const articles = data ? sortArticles(data) : []

  const rootLoader = useRootLoaderData()
  const siteMeta = rootLoader?.siteMeta

  return (
    <section className="grid grid-cols-1 px-4 md:grid-cols-12 md:px-0 lg:grid-cols-16">
      <div className="flex flex-col gap-y-12 pt-48 pb-12 md:col-span-6 md:col-start-6 md:py-48 lg:col-span-8 lg:col-start-8">
        <Heading as="h1">
          Hello, internet!
          <span className="wave ml-2">👋</span>
        </Heading>

        {siteMeta?.bio ? (
          <div>
            <PortableText value={siteMeta.bio} components={components} />
          </div>
        ) : null}

        {Array.isArray(articles) ? <Timeline articles={articles} /> : null}
      </div>
    </section>
  )
}
