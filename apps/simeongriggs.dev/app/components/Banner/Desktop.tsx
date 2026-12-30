import {clsx} from 'clsx'
import {ViewTransition} from 'react'
import {Blurhash} from 'react-blurhash'

import {EMPTY_IMAGE} from './emptyImage'

export const DESKTOP_WIDTH = 800
export const DESKTOP_HEIGHT = 1400

type DesktopProps = {
  isHome: boolean
  src: string
  blurHash?: string | null
  alt: string
}

const noop = () => {}

/**
 * Moves, resizes and cross-fades the banner when navigating between pages. The
 * timing is in the `::view-transition` rules in packages/tailwind/app.css
 *
 * The key swaps the banner for a new one with the same name when it changes,
 * which React animates. Updates are off because the router also renders when a
 * link is clicked, and animating that would delay the page.
 */
export function Desktop(props: DesktopProps) {
  const {isHome, src, blurHash, alt} = props

  return (
    <ViewTransition
      key={`${isHome ? 'home' : 'page'}-${src}`}
      name="banner"
      default="banner"
      update="none"
    >
      {/* The visible part of the image, measured in columns of the page grid */}
      <div
        className={clsx(
          `pointer-events-none fixed z-20 hidden overflow-hidden [--col:calc(100vw/12)] md:block lg:[--col:calc(100vw/16)]`,
          isHome
            ? `inset-y-(--col) left-(--col) w-[calc(var(--col)*3)] lg:w-[calc(var(--col)*5)]`
            : `inset-y-0 left-0 w-(--col) lg:w-[calc(var(--col)*3)]`,
        )}
      >
        {/* The whole image, which stays the height of the screen */}
        <div
          className={clsx(
            `absolute h-screen w-[calc(var(--col)*4)] bg-blue-500 lg:w-[calc(var(--col)*6)]`,
            isHome
              ? `-top-(--col) -left-(--col) translate-x-1/6 scale-[calc(10/12)] lg:translate-x-1/8 lg:scale-[calc(15/16)]`
              : `top-0 left-0 -translate-x-1/10 lg:-translate-x-1/5`,
          )}
        >
          {blurHash ? (
            <div className="absolute inset-0 overflow-hidden">
              <Blurhash
                hash={blurHash}
                width={DESKTOP_WIDTH}
                height={DESKTOP_HEIGHT}
                resolutionX={32}
                resolutionY={32}
                punch={1}
              />
            </div>
          ) : null}
          <picture>
            <source media="(max-width: 767.98px)" srcSet={EMPTY_IMAGE} />
            <img
              loading="eager"
              fetchPriority="high"
              src={src}
              alt={alt}
              className="absolute inset-0 h-full min-h-screen object-cover"
              width={DESKTOP_WIDTH}
              height={DESKTOP_HEIGHT}
              // React delays the page until images inside a ViewTransition
              // load, unless they have an onLoad handler
              onLoad={noop}
            />
          </picture>
        </div>
      </div>
    </ViewTransition>
  )
}
