import type {ActionFunction} from 'react-router'

import {themePreferenceCookie} from '~/cookies'

export const action: ActionFunction = async ({request}) => {
  const cookieHeader = request.headers.get('Cookie')
  const cookie = (await themePreferenceCookie.parse(cookieHeader)) || {}
  // The browser says which theme it wants, because only it knows the system
  // setting. Without JavaScript there is no value, so flip the saved choice.
  const requested = await request
    .formData()
    .then((data) => data.get('theme'))
    .catch(() => null)
  const themePreference =
    requested === `dark` || requested === `light`
      ? requested
      : cookie.themePreference === `dark`
        ? `light`
        : `dark`

  return new Response(JSON.stringify({themePreference}), {
    headers: {
      'Set-Cookie': await themePreferenceCookie.serialize({
        themePreference,
      }),
    },
  })
}
