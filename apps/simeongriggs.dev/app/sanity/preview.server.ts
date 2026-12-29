import {STUDIO_URL} from '@repo/constants'
import type {ClientPerspective} from '@sanity/client'

import {getEnv, getRequiredEnvValue} from '~/env.server'
import {getSession, PREVIEW_SESSION_NAME} from '~/sessions'
import {getSanityClient} from './client.server'
import {parsePerspective} from './perspective'

// Only these fields hold text that is shown as is. Encoding any other string
// would put invisible characters in values that the code compares or parses
const EDITABLE_TEXT = new Set([
  'bio',
  'description',
  'event',
  'summary',
  'text',
  'title',
])

/** Reads drafts, so only use it for a request that has a valid preview session. */
export function getPreviewClient(
  context: unknown,
  perspective: ClientPerspective = 'drafts',
) {
  return getSanityClient(context).withConfig({
    // The first version with the `drafts` perspective and release names
    apiVersion: '2025-02-19',
    perspective,
    stega: {
      enabled: true,
      studioUrl: STUDIO_URL.origin,
      filter: ({sourcePath, filterDefault, ...props}) =>
        EDITABLE_TEXT.has(String(sourcePath.at(-1))) &&
        filterDefault({sourcePath, filterDefault, ...props}),
    },
    token: getRequiredEnvValue(getEnv(context), 'SANITY_READ_TOKEN'),
    useCdn: false,
  })
}

/** The perspective Studio asked for, or null when the visitor is not previewing. */
export async function getPreviewPerspective(
  request: Request,
  context: unknown,
) {
  const cookie = request.headers.get('Cookie')

  // Skips the secrets for ordinary visitors, so the site works without them
  if (!cookie?.includes(`${PREVIEW_SESSION_NAME}=`)) return null

  const session = await getSession(getEnv(context), cookie)
  return session.has('perspective')
    ? parsePerspective(session.get('perspective'))
    : null
}

/** Drafts for an editor who is previewing, published content for anyone else. */
export async function getRequestClient(request: Request, context: unknown) {
  const perspective = await getPreviewPerspective(request, context)

  return perspective
    ? getPreviewClient(context, perspective)
    : getSanityClient(context)
}
