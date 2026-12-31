import {STUDIO_URL} from '@repo/constants'
import {validatePreviewUrl} from '@sanity/preview-url-secret'

import {fetchTweet, isTweetMediaUrl, TweetError} from '~/lib/tweet'
import {getPreviewClient} from '~/sanity/preview.server'
import type {Route} from './+types/resource.tweet'

const STUDIO_ORIGINS = [STUDIO_URL.origin, 'http://localhost:3333']

async function loadMedia(url: string) {
  if (!isTweetMediaUrl(url)) throw new TweetError('Not a file on X.', 400)

  const response = await fetch(url, {redirect: 'manual'})
  const type = response.headers.get('Content-Type') ?? ''
  if (!response.ok || !/^(image|video)\//.test(type)) {
    throw new TweetError('Could not download a file from X.', 502)
  }
  return new Response(response.body, {headers: {'Content-Type': type}})
}

async function load({request, context}: Route.LoaderArgs) {
  // Only the Studio may ask, so that strangers can't download through this site.
  // It proves itself with the short-lived secret that also turns preview on.
  const {isValid} = await validatePreviewUrl(
    getPreviewClient(context),
    request.url,
  )
  if (!isValid) throw new TweetError('Invalid secret.', 401)

  const {searchParams} = new URL(request.url)
  const media = searchParams.get('media')
  if (media) return loadMedia(media)

  const id = searchParams.get('id') ?? ''
  if (!/^\d{1,19}$/.test(id)) throw new TweetError('Not a post ID.', 400)

  return Response.json(await fetchTweet(id))
}

/** Lets the Studio copy a post, and its photos and videos, into Sanity. */
export const loader = async (args: Route.LoaderArgs) => {
  const response = await load(args).catch((error: unknown) => {
    if (error instanceof TweetError) {
      return Response.json({error: error.message}, {status: error.status})
    }
    console.error('Could not copy a post', error)
    return Response.json({error: 'Something went wrong.'}, {status: 500})
  })

  const origin = args.request.headers.get('Origin')
  if (origin && STUDIO_ORIGINS.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin)
  }
  response.headers.set('Vary', 'Origin')
  response.headers.set('Cache-Control', 'no-store')
  return response
}
