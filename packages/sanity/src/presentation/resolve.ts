import {defineDocuments, defineLocations} from 'sanity/presentation'
import type {PresentationPluginOptions} from 'sanity/presentation'

export const resolve: PresentationPluginOptions['resolve'] = {
  // Which document to open when browsing to a page in the preview
  mainDocuments: defineDocuments([
    {route: '/', filter: `_id == "siteMeta"`},
    {route: '/:slug', filter: `_type == "article" && slug.current == $slug`},
  ]),
  locations: {
    // Add more locations for other post types
    article: defineLocations({
      select: {
        title: 'title',
        slug: 'slug.current',
      },
      resolve: (doc) => ({
        locations: [
          {
            title: doc?.title || 'Untitled',
            href: `/${doc?.slug}`,
          },
          {title: 'Home', href: `/`},
        ],
      }),
    }),
  },
}
