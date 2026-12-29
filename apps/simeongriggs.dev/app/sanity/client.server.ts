import {createClient} from '@sanity/client'

import {getEnv} from '~/env.server'
import {resolveSanityConfig} from './resolveSanityConfig'

export function getSanityClient(context: unknown) {
  return createClient({
    ...resolveSanityConfig(getEnv(context)),
    useCdn: import.meta.env.PROD,
    perspective: 'published',
  })
}
