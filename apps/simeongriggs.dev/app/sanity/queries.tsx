import groq from 'groq'

const SANITY_IMAGE_OBJECT_STUB_ASSET = groq`
  _id,
  _type,
  altText,
  description,
`
const SANITY_IMAGE_OBJECT_STUB = groq`
  crop,
  hotspot,
  asset->{${SANITY_IMAGE_OBJECT_STUB_ASSET}}`

// The placeholder is about 1 KB, so only the banner asks for it
const BANNER_IMAGE = groq`
  crop,
  hotspot,
  asset->{
    ${SANITY_IMAGE_OBJECT_STUB_ASSET}
    metadata { lqip }
  }`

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
  image { ${BANNER_IMAGE} },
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

/** The home page shows the image of the newest article that has one. */
export const HOME_BANNER_QUERY = groq`
  *[
    _type == "article" && unlisted != true &&
    defined(published) && defined(image.asset)
  ]|order(published desc)[0].image { ${BANNER_IMAGE} }`

export const HOME_QUERY = groq`
  *[_type in ["article", "externalArticle", "talk", "youTubeVideo"] && unlisted != true]|order(published desc){
    _id,
    _type,
    _updatedAt,
    title,
    slug,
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
      image { ${SANITY_IMAGE_OBJECT_STUB} },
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
