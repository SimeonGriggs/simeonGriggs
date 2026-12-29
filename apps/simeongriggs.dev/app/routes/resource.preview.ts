import {validatePreviewUrl} from '@sanity/preview-url-secret'
import {data, redirect} from 'react-router'

import {getEnv} from '~/env.server'
import {parsePerspective} from '~/sanity/perspective'
import {getPreviewClient, getPreviewPerspective} from '~/sanity/preview.server'
import {commitSession, destroySession, getSession} from '~/sessions'
import type {Route} from './+types/resource.preview'

/** Studio opens this URL with a short-lived secret to turn preview on. */
export const loader = async ({request, context}: Route.LoaderArgs) => {
  const {isValid, redirectTo, studioPreviewPerspective} =
    await validatePreviewUrl(getPreviewClient(context), request.url)

  if (!isValid) {
    throw new Response('Invalid secret', {status: 401})
  }

  const env = getEnv(context)
  const session = await getSession(env)
  session.set('perspective', String(studioPreviewPerspective ?? 'drafts'))

  return redirect(redirectTo ?? '/', {
    headers: {
      'Cache-Control': 'no-store',
      'Set-Cookie': await commitSession(env, session),
    },
  })
}

/** Change what an existing preview shows, or leave it. */
export const action = async ({request, context}: Route.ActionArgs) => {
  if (!(await getPreviewPerspective(request, context))) {
    throw new Response('Preview is not on', {status: 403})
  }

  const env = getEnv(context)
  const session = await getSession(env, request.headers.get('Cookie'))
  const perspective = (await request.formData()).get('perspective')

  if (perspective) {
    session.set('perspective', String(perspective))
    return data(
      {perspective: parsePerspective(perspective)},
      {headers: {'Set-Cookie': await commitSession(env, session)}},
    )
  }

  return redirect('/', {
    headers: {'Set-Cookie': await destroySession(env, session)},
  })
}
