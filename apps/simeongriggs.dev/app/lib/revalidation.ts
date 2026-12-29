import type {ShouldRevalidateFunctionArgs} from 'react-router'

/** For the root route, whose loader reads the theme but never the query string. */
export function skipSearchChanges({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  const onlySearchChanged =
    !formMethod &&
    currentUrl.pathname === nextUrl.pathname &&
    currentUrl.search !== nextUrl.search

  return onlySearchChanged ? false : defaultShouldRevalidate
}

/**
 * For routes that load Sanity content. Without this, choosing a home page
 * filter or switching theme waits for every query on the page to run again.
 */
export function skipContentReload(args: ShouldRevalidateFunctionArgs) {
  return args.formAction === '/resource/toggle-theme'
    ? false
    : skipSearchChanges(args)
}
