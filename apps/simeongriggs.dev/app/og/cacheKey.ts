/**
 * Built from the stored document, never from the request's query string, so
 * extra or made-up parameters cannot force a new render.
 */
export function ogCacheKey(
  origin: string,
  id: string | null,
  revision?: string | null,
) {
  const url = new URL('/api/og', origin)
  if (id) url.searchParams.set('id', id)
  if (revision) url.searchParams.set('revision', revision)
  return url.toString()
}
