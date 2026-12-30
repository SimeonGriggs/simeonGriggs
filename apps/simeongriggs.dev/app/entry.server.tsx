import type {RouterContextProvider, EntryContext} from 'react-router'
import {ServerRouter} from 'react-router'
import {renderToReadableStream} from 'react-dom/server'
import {contentSecurityPolicy, createNonce} from '~/lib/securityHeaders'

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
  _loadContext: RouterContextProvider,
) {
  let shellRendered = false
  const nonce = createNonce()

  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} nonce={nonce} />,
    {
      nonce,
      // React sends large Suspense content after the page and moves it into
      // place with a script. Code blocks should be in the page itself.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      onError(error: unknown) {
        responseStatusCode = 500

        if (shellRendered) {
          console.error(error)
        }
      },
    },
  )

  shellRendered = true

  // Loaders have already finished, so this only waits for code to be imported
  await body.allReady

  responseHeaders.set('Content-Type', 'text/html')
  responseHeaders.set('Content-Security-Policy', contentSecurityPolicy(nonce))

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  })
}

/**
 * Lets the browser reuse an article it started loading when its link was
 * hovered. Without this it asks again when the link is clicked.
 */
export function handleDataRequest(
  response: Response,
  {request}: {request: Request},
) {
  const purpose =
    request.headers.get('Sec-Purpose') ?? request.headers.get('Purpose')

  if (
    request.method === 'GET' &&
    response.ok &&
    purpose?.includes('prefetch') &&
    !response.headers.has('Cache-Control')
  ) {
    response.headers.set('Cache-Control', 'private, max-age=30')
  }

  return response
}
