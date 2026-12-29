import {createCookie} from 'react-router'

export const themePreferenceCookie = createCookie(`themePreference`, {
  path: '/',
  // One year. Without this, browsers forget the choice when they close.
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
})
