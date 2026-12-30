import type {
  ArticleStub,
  CombinedStubs,
  ExternalArticleStub,
  TalkStub,
  YouTubeVideoStub,
} from '~/types/stubs'
import {urlFor} from '~/sanity/helpers'
import {useSanityConfig} from '~/hooks/useSanityConfig'
import {ChevronDownIcon} from '@heroicons/react/24/outline'
import Published from './Published'
import {Link, useSearchParams} from 'react-router'
import {BlockH2, Subheading, YouTubeThumbnail} from '@repo/frontend'
import clsx from 'clsx'

type TimelineProps = {
  articles: CombinedStubs
}

const DEFAULT_TAB = 'all'

export function Timeline({articles}: TimelineProps) {
  const uniqueTypes = [
    DEFAULT_TAB,
    ...new Set(articles.map((article) => article._type)),
  ]
  const [searchParams, setSearchParams] = useSearchParams()
  const current = searchParams.get('filter') || DEFAULT_TAB
  const handleTabChange = (value: string) => {
    setSearchParams({filter: value}, {preventScrollReset: true})
  }

  return (
    <>
      <Tabs tabs={uniqueTypes} current={current} onChange={handleTabChange} />
      <ul role="list" className="space-y-24">
        {articles
          .filter(
            (article) => current === DEFAULT_TAB || article._type === current,
          )
          .map((article) => (
            <li key={article._id} className="relative flex gap-x-4">
              {(() => {
                switch (article._type) {
                  case 'article':
                    return <BlogPost article={article} />
                  case 'externalArticle':
                    return <External article={article} />
                  case 'talk':
                    return <Talk article={article} />
                  case 'youTubeVideo':
                    return <Video article={article} />
                  default:
                    return null
                }
              })()}
            </li>
          ))}
      </ul>
    </>
  )
}

function BlogPost({article}: {article: ArticleStub}) {
  return (
    <article className="relative w-full">
      <div className="flex flex-col gap-6">
        <BlockH2 className="!my-0">
          <Link
            className="text-blue-500 hover:text-blue-700 dark:text-blue-200 dark:hover:text-blue-100"
            to={`/${article.slug.current}`}
            // Starts loading the article on hover, focus or touch
            prefetch="intent"
          >
            {article.title}
            <span aria-hidden="true">{` `}&rarr;</span>
            <span className="absolute inset-0"></span>
          </Link>
        </BlockH2>
        <Summary>{article.summary}</Summary>
        <div className="flex items-center justify-between gap-3">
          {article.published ? (
            <Published
              updated={article.updated ?? undefined}
              published={article.published}
            />
          ) : null}
          <Pill>Blog</Pill>
        </div>
      </div>
    </article>
  )
}

function Summary({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p className={clsx(`text-lg/8 text-gray-600 dark:text-white`, className)}>
      {children}
    </p>
  )
}

const THUMBNAIL_SIZES = '(min-width: 768px) 50vw, 100vw'
const THUMBNAIL_CLASSES = 'absolute inset-0 -z-10 size-full object-cover'

function Video({
  article,
  pillText,
  thumbnailSrcSet,
}: {
  article: YouTubeVideoStub
  pillText?: string
  thumbnailSrcSet?: string
}) {
  return (
    <article className="relative w-full min-w-0 overflow-hidden rounded-tl-lg rounded-tr-4xl rounded-b-lg bg-white shadow-md ring-1 shadow-black/5 ring-black/5 dark:bg-blue-900">
      <div className="relative isolate flex aspect-[16/9] w-full flex-col justify-end overflow-hidden">
        {article.thumbnailUrl && thumbnailSrcSet ? (
          <img
            alt=""
            loading="lazy"
            sizes={THUMBNAIL_SIZES}
            srcSet={thumbnailSrcSet}
            src={article.thumbnailUrl}
            className={THUMBNAIL_CLASSES}
          />
        ) : article.thumbnailUrl ? (
          <YouTubeThumbnail
            alt=""
            sizes={THUMBNAIL_SIZES}
            src={article.thumbnailUrl}
            className={THUMBNAIL_CLASSES}
          />
        ) : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-blue-600 via-blue-600/40" />
        <div className="absolute inset-0 -z-10 rounded-r-2xl ring-1 ring-blue-700/10 ring-inset" />

        <div className="flex flex-col gap-3 overflow-hidden p-8 text-gray-300">
          {article.link ? (
            <a
              className="absolute inset-0 z-10"
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="sr-only">Watch {article.title}</span>
            </a>
          ) : null}
          <BlockH2 dark className="text-balance">
            <span className="absolute inset-0" />
            {article.title}
          </BlockH2>
        </div>
      </div>
      <div className="flex flex-col gap-3 p-8">
        <Summary className="line-clamp-3">{article.summary}</Summary>

        {article.link ? (
          <p className="text-base/8 font-semibold text-blue-500 hover:text-blue-700 dark:text-blue-200 dark:hover:text-blue-100">
            <a href={article.link} target="_blank" rel="noopener noreferrer">
              Watch on YouTube <span aria-hidden="true">&rarr;</span>
            </a>
          </p>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          {article.published ? (
            <Published published={article.published} />
          ) : null}
          <Pill>{pillText || 'YouTube'}</Pill>
        </div>
      </div>
    </article>
  )
}

const THUMBNAIL_WIDTHS = [480, 768, 1280, 1920]

function Talk({article}: {article: TalkStub}) {
  const sanity = useSanityConfig()
  const {image} = article
  const thumbnailSrcSet = image
    ? THUMBNAIL_WIDTHS.map((width) => {
        const url = urlFor(image, sanity)
          .width(width)
          .height((width * 9) / 16)
          .auto('format')
          .url()
        return `${url} ${width}w`
      }).join(', ')
    : undefined

  // Transform TalkStub to YouTubeVideoStub format for Video component
  const videoProps: YouTubeVideoStub = {
    _id: article._id,
    _type: 'youTubeVideo' as const,
    title: [article.title, article.event].filter(Boolean).join(' @ ') || '',
    summary: article.summary,
    published: article.published,
    link: article.link,
    duration: null, // Talks don't have a duration
    thumbnailUrl: article.image
      ? urlFor(article.image, sanity)
          .width(1920)
          .height(1080)
          .auto('format')
          .url()
      : null,
  }

  return (
    <Video
      article={videoProps}
      pillText="Talk"
      thumbnailSrcSet={thumbnailSrcSet}
    />
  )
}

function External({article}: {article: ExternalArticleStub}) {
  const href = article.url ?? undefined
  const pill =
    article.source === 'planetscale'
      ? 'PlanetScale'
      : article.source === 'sanity_guides'
        ? 'Sanity Guide'
        : 'Sanity Course'

  return (
    <div className="flex w-full justify-between">
      <div className="flex w-full flex-col gap-4 py-0.5 text-lg/8 text-gray-500">
        <h2>
          {href ? (
            <a
              className="font-medium text-blue-500 hover:text-blue-700 dark:text-blue-200 dark:hover:text-blue-100"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {article.title} &rarr;
              <span className="absolute inset-0"></span>
            </a>
          ) : (
            <span className="font-medium">{article.title}</span>
          )}
        </h2>
        <Summary>{article.summary}</Summary>

        <div className="flex items-center justify-between gap-3">
          {article.published ? (
            <Published
              updated={article.updated ? article.updated : undefined}
              published={article.published}
            />
          ) : null}

          <Pill>{pill}</Pill>
        </div>
      </div>
    </div>
  )
}

function Pill({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={clsx(
        `relative z-10 flex items-center rounded-full bg-blue-500 px-3 py-1.5 text-white dark:bg-blue-500 dark:text-blue-50`,
        className,
      )}
    >
      <Subheading as="span" dark>
        {children}
      </Subheading>
    </span>
  )
}

type TabsProps = {
  current: string
  tabs: string[]
  onChange: (value: string) => void
}

const TAB_TITLES: Record<string, string> = {
  all: 'All',
  article: 'Blogs',
  externalArticle: 'External',
  talk: 'Talks',
  youTubeVideo: 'YouTube',
}

function Tabs({tabs, current, onChange}: TabsProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:hidden">
        <select
          name="timeline-tab"
          value={current}
          aria-label="Select a tab"
          onChange={(event) => onChange(event.target.value)}
          className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-2 pr-8 pl-3 text-base text-gray-900 outline -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600 dark:bg-blue-950 dark:text-white dark:outline-blue-300"
        >
          {tabs.map((tab) => (
            <option value={tab} key={tab}>
              {TAB_TITLES[tab] ?? tab}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none col-start-1 row-start-1 mr-3 size-5 self-center justify-self-end text-blue-500 dark:text-blue-200"
        />
      </div>
      <div className="sticky top-0 z-10 hidden bg-white lg:block dark:bg-blue-950">
        <div className="border-b border-gray-200 dark:border-blue-700">
          <nav aria-label="Tabs" className="-mb-px flex justify-between">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => onChange(tab)}
                aria-current={tab === current ? 'page' : undefined}
                className={clsx(
                  tab === current
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                  'border-b-2 px-1 py-4 text-sm font-medium whitespace-nowrap',
                )}
              >
                <Subheading as="span">{TAB_TITLES[tab] ?? tab}</Subheading>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </>
  )
}
