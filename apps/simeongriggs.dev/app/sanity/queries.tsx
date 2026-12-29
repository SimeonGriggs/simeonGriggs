import groq from 'groq'

const SANITY_IMAGE_OBJECT_STUB_ASSET = groq`
  _id,
  _type,
  altText,
  description,
  metadata {
    blurHash
  },
`
const SANITY_IMAGE_OBJECT_STUB = groq`
  crop,
  hotspot,
  asset->{${SANITY_IMAGE_OBJECT_STUB_ASSET}}`

export const SITE_META_QUERY = groq`*[_id == "siteMeta"][0]{
  _id,
  author,
  bio,
  description,
  siteUrl,
  title
}`

export const ARTICLE_QUERY = groq`*[_type == "article" && slug.current == $slug][0]{
  _updatedAt,
  _id,
  title,
  slug,
  published,
  updated,
  summary,
  seo { seoTitle, seoDescription },
  image { ${SANITY_IMAGE_OBJECT_STUB} },
  "tableOfContents": content[style in ["h2", "h3"]],
  content[] {
        ...,
        _type == "block" => {
          ...,
          markDefs[]{
            ...,
            _type == "reference" => {
              "slug": @->slug.current,
              "title": @->title,
            },
          },
        },
        _type == "image" => {${SANITY_IMAGE_OBJECT_STUB}},
        _type == "button" => {
          link {
            text,
            reference->{slug},
            link
          },
        },
        _type == "talks" => {
          "talks": *[_type == "talk" && defined(slug.current)]|order(eventDate desc){
            _id,
            _type,
            title,
            slug,
            event,
            eventDate,
            location,
            link,
            video {
              title,
              url
            },
            image { ${SANITY_IMAGE_OBJECT_STUB} },
          }
        },
        _type == "gallery" => {
          "images": *[_type == "sanity.imageAsset" && references(^._ref)]|order(_createdAt desc){
            url,
            ${SANITY_IMAGE_OBJECT_STUB_ASSET}
          }
        }
    }
  }`

export const HOME_QUERY = groq`
  *[_type in ["article", "externalArticle", "talk", "youTubeVideo"] && unlisted != true]|order(published desc){
    _id,
    _type,
    _updatedAt,
    title,
    slug,
    image { ${SANITY_IMAGE_OBJECT_STUB} },
    _type == "article" => {
      published,
      updated,
      summary
    },
    _type == "externalArticle" => {
      source,
      url,
      published,
      updated,
      summary
    },
    _type == "talk" => { 
      "published": eventDate,
      updated,
      "summary": pt::text(content),
      event,
      link
    },
    _type == "youTubeVideo" => {
      "published": publishedAt,
      thumbnailUrl,
      "summary": description,
      duration,
      "link": "https://www.youtube.com/watch?v=" + id
    }
}`
