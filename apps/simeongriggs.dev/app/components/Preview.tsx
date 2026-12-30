import {lazy, Suspense, useSyncExternalStore} from 'react'

// The `.client` file is left out of the Worker, which has a size limit, and
// `lazy` keeps it out of the JavaScript that ordinary visitors download
const PreviewTools = lazy(() => import('./PreviewTools.client'))

const subscribe = () => () => {}

export function Preview() {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )

  return isClient ? (
    <Suspense>
      <PreviewTools />
    </Suspense>
  ) : null
}
