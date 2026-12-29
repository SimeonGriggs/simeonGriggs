import type {RouterContextProvider, EntryContext} from 'react-router'
import {ServerRouter} from 'react-router'
import {isbot} from 'isbot'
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
  const userAgent = request.headers.get('user-agent')

  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} nonce={nonce} />,
    {
      nonce,
      onError(error: unknown) {
        responseStatusCode = 500

        if (shellRendered) {
          console.error(error)
        }
      },
    },
  )

  shellRendered = true

  if ((userAgent && isbot(userAgent)) || routerContext.isSpaMode) {
    await body.allReady
  }

  responseHeaders.set('Content-Type', 'text/html')
  responseHeaders.set('Content-Security-Policy', contentSecurityPolicy(nonce))

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  })
}
