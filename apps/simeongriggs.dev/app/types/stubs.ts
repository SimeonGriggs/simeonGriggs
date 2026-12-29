import {z} from 'zod'

import {optionalImageZ} from './image'
import {slugZ} from './slug'

// Articles, from this blog
export const articleStubZ = z.object({
  _id: z.string(),
  _type: z.literal('article'),
  slug: slugZ,
  title: z.string().nullable(),
  summary: z.string().nullable(),
  published: z.string().nullable(),
  updated: z.string().nullable(),
  image: optionalImageZ,
})

export type ArticleStub = z.infer<typeof articleStubZ>

export const articleStubsZ = z.array(articleStubZ)

export const talkStubZ = z.object({
  _id: z.string(),
  _type: z.literal('talk'),
  slug: slugZ.nullable(),
  title: z.string().nullable(),
  summary: z.string().nullable(),
  published: z.string().nullable(),
  updated: z.string().nullable(),
  image: optionalImageZ,
  event: z.string().nullable(),
  link: z.string().nullable(),
})

export type TalkStub = z.infer<typeof talkStubZ>

export const externalArticleStubZ = z.object({
  _id: z.string(),
  _type: z.literal('externalArticle'),
  title: z.string().nullable(),
  summary: z.string().nullable(),
  published: z.string().nullable(),
  updated: z.string().nullable(),
  image: optionalImageZ,
  source: z.enum(['planetscale', 'sanity_guides', 'sanity_learn']),
  url: z.string().nullable(),
})

export type ExternalArticleStub = z.infer<typeof externalArticleStubZ>

export const externalArticleStubsZ = z.array(externalArticleStubZ)

// YouTube Video Documents, from this blog
export const youTubeVideoStubZ = z.object({
  _id: z.string(),
  _type: z.literal('youTubeVideo'),
  title: z.string().nullable(),
  published: z.string().nullable(),
  thumbnailUrl: z.string().nullable(),
  duration: z.string().nullable(),
  summary: z.string().nullable(),
  link: z.string().nullable(),
})

export type YouTubeVideoStub = z.infer<typeof youTubeVideoStubZ>

export const youTubeVideoStubsZ = z.array(youTubeVideoStubZ)

const combinedStubZ = z.discriminatedUnion('_type', [
  articleStubZ,
  talkStubZ,
  externalArticleStubZ,
  youTubeVideoStubZ,
])

export type CombinedStubs = z.infer<typeof combinedStubZ>[]

/**
 * Validate each document on its own, so one that is incomplete is left out
 * (and logged) instead of failing every page that lists it.
 */
export function parseCombinedStubs(result: unknown): CombinedStubs {
  return z
    .array(z.unknown())
    .parse(result)
    .flatMap((item) => {
      const parsed = combinedStubZ.safeParse(item)
      if (parsed.success) return [parsed.data]

      const id = (item as {_id?: unknown} | null)?._id
      console.error(`Skipped invalid document ${id}`, parsed.error.issues)
      return []
    })
}
