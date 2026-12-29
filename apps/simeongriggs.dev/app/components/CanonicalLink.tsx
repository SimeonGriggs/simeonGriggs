import {useLocation} from 'react-router'

import {SITE_URL} from '@repo/constants'
import {removeTrailingSlash} from '~/lib/helpers'

export default function CanonicalLink() {
  const {pathname} = useLocation()
  const canonicalUrl = removeTrailingSlash(`${SITE_URL.origin}${pathname}`)

  return <link rel="canonical" href={canonicalUrl} />
}
