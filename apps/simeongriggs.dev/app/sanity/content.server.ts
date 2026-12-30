import type {QueryParams} from '@sanity/client'
import type {RouterContextProvider} from 'react-router'

import {cloudflareContext} from '~/env.server'
import {getSanityClient} from './client.server'
import {contentCacheKey, readThrough} from './contentCache'
import {getPreviewClient, getPreviewPerspective} from './preview.server'

type ContentRequest = {
  request: Request
  context: Readonly<RouterContextProvider>
  query: string
  params?: QueryParams
}

/**
 * Drafts for an editor who is previewing, always fresh. Anyone else gets
 * published content from Cloudflare's cache, without waiting for Sanity.
 */
export async function fetchContent({
  request,
  context,
  query,
  params = {},
}: ContentRequest): Promise<unknown> {
  const perspective = await getPreviewPerspective(request, context)
  if (perspective) {
    return getPreviewClient(context, perspective).fetch(query, params)
  }

  const client = getSanityClient(context)
  const load = () => client.fetch<unknown>(query, params)
  if (import.meta.env.DEV) return load()

  const {projectId, dataset, apiVersion} = client.config()
  const {ctx} = context.get(cloudflareContext)

  return readThrough({
    cache: (caches as CacheStorage & {default: Cache}).default,
    key: await contentCacheKey(new URL(request.url).origin, [
      projectId,
      dataset,
      apiVersion,
      query,
      params,
    ]),
    load,
    waitUntil: (promise) => ctx.waitUntil(promise),
  })
}
