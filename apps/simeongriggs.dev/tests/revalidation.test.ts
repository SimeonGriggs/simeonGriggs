import assert from 'node:assert/strict'
import {test} from 'node:test'
import type {ShouldRevalidateFunctionArgs} from 'react-router'

import {skipContentReload, skipSearchChanges} from '../app/lib/revalidation'

const args = (
  from: string,
  to: string,
  rest: Partial<ShouldRevalidateFunctionArgs> = {},
): ShouldRevalidateFunctionArgs => ({
  currentUrl: new URL(from, 'https://example.com'),
  nextUrl: new URL(to, 'https://example.com'),
  currentParams: {},
  nextParams: {},
  defaultShouldRevalidate: true,
  ...rest,
})

test('changing the home page filter loads nothing', () => {
  assert.equal(skipSearchChanges(args('/', '/?filter=talk')), false)
  assert.equal(skipContentReload(args('/', '/?filter=talk')), false)
})

test('switching theme reloads the theme but not the content', () => {
  const toggle = args('/?filter=talk', '/?filter=talk', {
    formMethod: 'POST',
    formAction: '/resource/toggle-theme',
  })
  assert.equal(skipSearchChanges(toggle), true)
  assert.equal(skipContentReload(toggle), false)
})

test('Studio refreshes and preview changes still reload content', () => {
  assert.equal(skipContentReload(args('/post', '/post')), true)
  assert.equal(
    skipContentReload(
      args('/post', '/post', {
        formMethod: 'POST',
        formAction: '/resource/preview',
      }),
    ),
    true,
  )
})
