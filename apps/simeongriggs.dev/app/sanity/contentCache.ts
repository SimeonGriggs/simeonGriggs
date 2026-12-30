/** Content younger than this is used as it is. */
export const FRESH_SECONDS = 60
/** Older content is still used, but updated in the background for next time. */
export const KEEP_SECONDS = 60 * 60 * 24

const SAVED_AT = 'X-Saved-At'

type ReadThroughOptions = {
  cache: Pick<Cache, 'match' | 'put' | 'delete'>
  key: string
  load: () => Promise<unknown>
  waitUntil: (promise: Promise<unknown>) => void
  now?: () => number
}

/** Changes with the query, so a deploy never reads content in an old shape. */
export async function contentCacheKey(origin: string, parts: unknown[]) {
  const bytes = new TextEncoder().encode(JSON.stringify(parts))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hash = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')

  return new URL(`/__content/${hash}`, origin).toString()
}

/**
 * Answers from the cache when it can. If Sanity is unreachable, visitors keep
 * seeing the last saved content.
 */
export async function readThrough({
  cache,
  key,
  load,
  waitUntil,
  now = Date.now,
}: ReadThroughOptions): Promise<unknown> {
  const update = async () => {
    const result = await load()

    // A missing article may be published at any moment, so it isn't saved
    const saving =
      result === null || result === undefined
        ? cache.delete(key)
        : cache.put(
            key,
            Response.json(result, {
              headers: {
                'Cache-Control': `public, max-age=${KEEP_SECONDS}`,
                [SAVED_AT]: String(now()),
              },
            }),
          )
    waitUntil(
      Promise.resolve(saving).catch((error) =>
        console.error('Could not save content', error),
      ),
    )

    return result
  }

  const saved = await cache.match(key)
  if (!saved) return update()

  const age = (now() - Number(saved.headers.get(SAVED_AT))) / 1000
  if (age > FRESH_SECONDS) {
    waitUntil(
      update().catch((error) =>
        console.error('Could not update content', error),
      ),
    )
  }

  return saved.json()
}
