import type {ClientPerspective} from '@sanity/client'

/**
 * Studio sends `drafts`, `published`, or a list of releases such as
 * `rSummer,drafts`. Anything else falls back to drafts.
 */
export function parsePerspective(value: unknown): ClientPerspective {
  if (typeof value !== 'string' || !/^\w+(,\w+)*$/.test(value)) return 'drafts'
  if (value === 'published') return value

  const names = value
    .split(',')
    .filter((name) => !['raw', 'previewDrafts', 'drafts'].includes(name))

  return names.length > 0 ? [...names, 'drafts'] : 'drafts'
}
