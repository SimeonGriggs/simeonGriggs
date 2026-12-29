import {Heading, Lead} from '@repo/frontend'
import {SITE_NAME} from '@repo/constants'
import {Link} from 'react-router'

import Header from '~/components/Header'

/** Uses no Sanity content, so it still renders when Sanity is the problem. */
export function ErrorPage({status}: {status: number}) {
  const isNotFound = status === 404
  const title = isNotFound ? 'Page not found' : 'Something went wrong'

  return (
    <>
      <title>{`${title} | ${SITE_NAME}`}</title>
      <meta name="robots" content="noindex" />
      <Header title={SITE_NAME} />
      <main
        id="content"
        tabIndex={-1}
        className="grid grid-cols-1 px-4 outline-none md:grid-cols-12 md:px-0 lg:grid-cols-16"
      >
        <div className="flex flex-col items-start gap-y-6 py-48 md:col-span-8 md:col-start-3 lg:col-span-8 lg:col-start-5">
          <p className="font-mono text-blue-500 dark:text-blue-200">{status}</p>
          <Heading as="h1">{title}</Heading>
          <Lead>
            {isNotFound
              ? 'There is nothing at this address. It may have moved, or never existed.'
              : 'This page could not be loaded. Please try again in a moment.'}
          </Lead>
          <Link
            to="/"
            className="text-lg font-medium text-blue-500 hover:text-blue-700 dark:text-blue-200 dark:hover:text-blue-100"
          >
            <span aria-hidden="true">&larr;</span> Read the latest posts
          </Link>
        </div>
      </main>
    </>
  )
}
