import type {MetaFunction} from 'react-router'
import {useLoaderData} from 'react-router'
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  PROD_OG_URL,
} from '../../../../packages/constants/src'

import Article from '~/components/Article'
import {skipContentReload} from '~/lib/revalidation'
import type {loader as layoutLoader} from '~/routes/_website'
import {getRequestClient} from '~/sanity/preview.server'
import {ARTICLE_QUERY} from '~/sanity/queries'
import type {Article as ArticleType} from '~/types/article'
import {articleZ} from '~/types/article'
import type {Route} from './+types/_website.$slug'

export const handle = {id: `article`}

export const shouldRevalidate = skipContentReload

export const meta: MetaFunction<
  typeof loader,
  {
    'routes/_website': typeof layoutLoader
  }
> = (props) => {
  const {loaderData, matches} = props
  const routeData = loaderData as Awaited<ReturnType<typeof loader>> | undefined
  const layoutData = matches.find(
    (match) => match.id === `routes/_website`,
  )?.loaderData

  const {_id, _updatedAt, title, summary} = routeData?.article ?? {}
  const baseUrl = layoutData?.origin ?? PROD_OG_URL
  const ogImageUrl = new URL(`/api/og`, baseUrl)

  if (_id) {
    ogImageUrl.searchParams.set(`id`, _id)
  }
  if (_updatedAt) {
    ogImageUrl.searchParams.set(`updatedAt`, _updatedAt)
  }

  // SEO Meta
  const pageTitle = layoutData
    ? [title, layoutData.siteMeta?.title].filter(Boolean).join(` | `)
    : title

  return [
    {title: pageTitle},
    {name: 'description', content: summary},
    {property: 'twitter:card', content: 'summary_large_image'},
    {
      property: 'twitter:creator',
      content: layoutData ? String(layoutData.siteMeta?.author) : '',
    },
    {property: 'twitter:title', content: pageTitle},
    {property: 'twitter:description', content: summary},
    {property: 'og:title', content: pageTitle},
    {property: 'og:description', content: summary},
    {property: 'og:type', content: 'website'},
    {property: 'og:image:width', content: String(OG_IMAGE_WIDTH)},
    {property: 'og:image:height', content: String(OG_IMAGE_HEIGHT)},
    {property: 'og:image', content: ogImageUrl.toString()},
  ]
}

export const loader = async ({request, params, context}: Route.LoaderArgs) => {
  const query = ARTICLE_QUERY

  const sanity = await getRequestClient(request, context)
  const article = await sanity
    .fetch<ArticleType | null>(query, params)
    .then((result) => {
      return result ? articleZ.parse(result) : null
    })

  if (!article) {
    throw new Response(`Article not found`, {status: 404})
  }

  return {
    article,
  }
}

export default function Index() {
  const {article} = useLoaderData<typeof loader>()
  return <Article article={article} />
}
