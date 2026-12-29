import {createRequestHandler, RouterContextProvider} from 'react-router'
import {cloudflareContext} from '~/env.server'
import {withSecurityHeaders} from '~/lib/securityHeaders'

import type {AppEnv} from '~/env.server'

declare global {
  interface CloudflareEnvironment extends AppEnv {}
}

const requestHandler = createRequestHandler(
  () => import('virtual:react-router/server-build'),
  import.meta.env.MODE,
)

export default {
  async fetch(request, env, ctx) {
    const context = new RouterContextProvider()
    context.set(cloudflareContext, {env, ctx})
    return withSecurityHeaders(await requestHandler(request, context))
  },
} satisfies ExportedHandler<CloudflareEnvironment>
