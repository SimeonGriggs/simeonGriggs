import assert from 'node:assert/strict'
import {test} from 'node:test'

import {
  contentCacheKey,
  FRESH_SECONDS,
  readThrough,
} from '../app/sanity/contentCache'

function setup() {
  const store = new Map<string, Response>()
  const background: Promise<unknown>[] = []
  let time = 1_000_000
  let content: unknown = 'first'
  let loads = 0

  return {
    store,
    loads: () => loads,
    publish: (value: unknown) => (content = value),
    wait: (seconds: number) => (time += seconds * 1000),
    settle: async () => {
      while (background.length) await background.shift()
    },
    read: () =>
      readThrough({
        cache: {
          match: async (key) => store.get(String(key))?.clone(),
          put: async (key, response) => void store.set(String(key), response),
          delete: async (key) => store.delete(String(key)),
        },
        key: 'https://example.com/key',
        load: async () => {
          loads++
          if (content instanceof Error) throw content
          return content
        },
        waitUntil: (promise) => void background.push(promise),
        now: () => time,
      }),
  }
}

test('fresh content is loaded once', async () => {
  const site = setup()
  assert.equal(await site.read(), 'first')
  await site.settle()
  assert.equal(await site.read(), 'first')
  assert.equal(site.loads(), 1)
})

test('older content is shown once more while it updates', async () => {
  const site = setup()
  await site.read()
  await site.settle()
  site.publish('second')
  site.wait(FRESH_SECONDS + 1)
  assert.equal(await site.read(), 'first')
  await site.settle()
  assert.equal(await site.read(), 'second')
})

test('missing articles are not saved, and deleted ones are removed', async () => {
  const site = setup()
  site.publish(null)
  assert.equal(await site.read(), null)
  await site.settle()
  site.publish('published')
  assert.equal(await site.read(), 'published')
  await site.settle()

  site.publish(null)
  site.wait(FRESH_SECONDS + 1)
  await site.read()
  await site.settle()
  assert.equal(await site.read(), null)
})

test('saved content survives a Sanity outage', async (t) => {
  t.mock.method(console, 'error', () => {})
  const site = setup()
  await site.read()
  await site.settle()
  site.publish(new Error('Sanity is down'))
  site.wait(FRESH_SECONDS + 1)
  assert.equal(await site.read(), 'first')
  await site.settle()
  assert.equal(await site.read(), 'first')
})

test('each query and set of parameters has its own key', async () => {
  const key = (...parts: unknown[]) =>
    contentCacheKey('https://example.com', parts)
  assert.equal(await key('q', {slug: 'a'}), await key('q', {slug: 'a'}))
  assert.notEqual(await key('q', {slug: 'a'}), await key('q', {slug: 'b'}))
  assert.notEqual(await key('q', {}), await key('r', {}))
})
