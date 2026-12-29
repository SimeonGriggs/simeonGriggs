import assert from 'node:assert/strict'
import {test} from 'node:test'

import {sortArticles} from '../app/lib/sortArticles'
import type {CombinedStubs} from '../app/types/stubs'

const stub = (_id: string, _type: string, published: string | null) =>
  ({_id, _type, published}) as CombinedStubs[number]

const ids = (stubs: CombinedStubs) => sortArticles(stubs).map(({_id}) => _id)

test('sorts newest first and drops unpublished items', () => {
  assert.deepEqual(
    ids([
      stub('old', 'article', '2024-01-01'),
      stub('draft', 'article', null),
      stub('new', 'article', '2026-01-01'),
    ]),
    ['new', 'old'],
  )
})

test('moves the newest blog post to the top', () => {
  assert.deepEqual(
    ids([
      stub('talk', 'talk', '2026-03-01'),
      stub('video', 'youTubeVideo', '2026-02-01'),
      stub('post', 'article', '2026-01-01'),
      stub('older-post', 'article', '2025-01-01'),
    ]),
    ['post', 'talk', 'video', 'older-post'],
  )
})
