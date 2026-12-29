import {z} from 'zod'

import {typedObjectZ} from './block'
import {optionalImageZ} from './image'
import {slugZ} from './slug'

export const articleZ = z.object({
  _id: z.string(),
  _updatedAt: z.string(),
  slug: slugZ,
  published: z.string().nullable(),
  updated: z.string().nullable(),
  title: z.string().nullable(),
  summary: z.string().nullable(),
  seo: z
    .object({
      seoTitle: z.string().nullable(),
      seoDescription: z.string().nullable(),
    })
    .nullable(),
  image: optionalImageZ,
  tableOfContents: z.array(typedObjectZ).nullable(),
  content: z.array(typedObjectZ).nullable(),
})

export type Article = z.infer<typeof articleZ>
