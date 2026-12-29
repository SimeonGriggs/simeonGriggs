import assert from 'node:assert/strict'
import {test} from 'node:test'

import {parsePerspective} from '../app/sanity/perspective'

test('accepts the perspectives Studio sends', () => {
  assert.equal(parsePerspective('drafts'), 'drafts')
  assert.equal(parsePerspective('published'), 'published')
  assert.deepEqual(parsePerspective('rSummer,drafts'), ['rSummer', 'drafts'])
})

test('falls back to drafts for anything else', () => {
  for (const value of [undefined, '', 'raw', 'previewDrafts', 'a b', '../x']) {
    assert.equal(parsePerspective(value), 'drafts')
  }
})
