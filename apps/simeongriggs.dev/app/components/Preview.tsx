import {lazy, Suspense} from 'react'
import {useIsClient} from 'usehooks-ts'

// The `.client` file is left out of the Worker, which has a size limit, and
// `lazy` keeps it out of the JavaScript that ordinary visitors download
const PreviewTools = lazy(() => import('./PreviewTools.client'))

export function Preview() {
  const isClient = useIsClient()

  return isClient ? (
    <Suspense>
      <PreviewTools />
    </Suspense>
  ) : null
}
