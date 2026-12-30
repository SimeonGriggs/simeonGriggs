import styles from '@repo/tailwind/app.css?url'
import type {ReactNode} from 'react'
import type {LinksFunction, LoaderFunctionArgs} from 'react-router'
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useLoaderData,
  useRouteError,
  useRouteLoaderData,
} from 'react-router'
import {z} from 'zod'

import CanonicalLink from '~/components/CanonicalLink'
import {ErrorPage} from '~/components/ErrorPage'
import {Preview} from '~/components/Preview'
import {themePreferenceCookie} from '~/cookies'
import {getEnv} from '~/env.server'
import {getPreviewPerspective} from '~/sanity/preview.server'
import {resolveSanityConfig} from '~/sanity/resolveSanityConfig'
import {getBodyClassNames} from '~/lib/getBodyClassNames'
import {skipSearchChanges} from '~/lib/revalidation'

export const handle = {id: `root`}

export const shouldRevalidate = skipSearchChanges

const fonts = [
  `/fonts/Archivo-Variable-latin.woff2`,
  `/fonts/JetBrainsMono-Regular-latin.woff2`,
]

export const links: LinksFunction = () => {
  return [
    {rel: 'preload', href: styles, as: 'style'},
    {rel: 'stylesheet', href: styles},
    ...fonts.map((href: string) => ({
      rel: 'preload',
      as: 'font',
      href,
      type: 'font/woff2',
      crossOrigin: 'anonymous' as const,
    })),
    {rel: 'preconnect', href: 'https://cdn.sanity.io'},
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      href: `/feed.xml`,
      title: 'XML Feed',
    },
  ]
}

export const loader = async ({request, context}: LoaderFunctionArgs) => {
  // Dark/light mode
  const cookieHeader = request.headers.get('Cookie')
  const cookie = (await themePreferenceCookie.parse(cookieHeader)) || {}
  const themePreference = z
    .union([z.literal('dark'), z.literal('light')])
    .optional()
    .parse(cookie.themePreference)

  return {
    preview: Boolean(await getPreviewPerspective(request, context)),
    themePreference: themePreference ?? ('system' as const),
    sanity: resolveSanityConfig(getEnv(context)),
  }
}

export function Layout({children}: {children: ReactNode}) {
  // Missing when the root loader itself failed, so nothing here can rely on it
  const data = useRouteLoaderData<typeof loader>('root')
  const themePreference = data?.themePreference ?? 'system'

  return (
    <html
      lang="en"
      className="scroll-pt-12 overflow-auto motion-safe:scroll-smooth"
    >
      <head>
        <Meta />
        <Links />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#2522fc" />
        <meta
          name="color-scheme"
          content={
            themePreference === 'system' ? 'light dark' : themePreference
          }
        />
        <meta name="type" content="website" />
        <CanonicalLink />
      </head>
      <body className={getBodyClassNames(themePreference)}>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  const {preview} = useLoaderData<typeof loader>()

  return (
    <>
      <Outlet />
      {preview ? <Preview /> : null}
    </>
  )
}

export function ErrorBoundary() {
  const error = useRouteError()

  return <ErrorPage status={isRouteErrorResponse(error) ? error.status : 500} />
}
