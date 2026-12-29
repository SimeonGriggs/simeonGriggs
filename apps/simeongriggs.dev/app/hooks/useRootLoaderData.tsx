import {useRouteLoaderData} from 'react-router'

import type {loader} from '~/routes/_website'

export function useRootLoaderData() {
  return useRouteLoaderData<typeof loader>('routes/_website')
}
