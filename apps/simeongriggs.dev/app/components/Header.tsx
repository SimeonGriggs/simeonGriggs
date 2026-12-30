import {Link} from 'react-router'

import {GitHub, X, YouTube} from '~/components/icons'
import ThemeToggle from '~/components/ThemeToggle'

const menuClasses =
  'fixed text-sm z-[100] [view-transition-name:header] inset-0 bottom-auto md:bottom-0 md:right-auto md:w-1/12 lg:w-1/16 flex items-center justify-center'
export const buttonClasses =
  'flex items-center justify-center p-1 size-6 text-blue-500 rounded-full bg-white hover:bg-blue-950 hover:text-white'

type HeaderProps = {
  title: string
}

const Header = (props: HeaderProps) => {
  const {title} = props

  return (
    <header className={menuClasses}>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-10 focus:bg-white focus:px-3 focus:py-2 focus:whitespace-nowrap focus:text-blue-500"
      >
        Skip to content
      </a>
      <div className="flex items-center justify-center border-r-2 border-l-2 border-blue-500 bg-blue-500 px-3 py-2 font-mono text-white md:w-full md:flex-col md:border-none md:py-8">
        <Link
          to="/"
          prefetch="intent"
          className="md:text-vertical flex items-center justify-center hover:bg-blue-950"
        >
          {title}
        </Link>

        <div className="md:border-t-none mx-3 w-12 border-t border-white max-[380px]:mx-1.5 max-[380px]:w-2 md:mx-0 md:my-4 md:h-16 md:w-auto md:border-l lg:h-24" />

        <div className="flex space-x-3 md:flex-col md:space-y-3 md:space-x-0">
          <a
            className={buttonClasses}
            href="https://x.com/simeonGriggs/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <X className="w-full" />
            <div className="sr-only">Twitter</div>
          </a>
          <a
            className={buttonClasses}
            href="https://github.com/SimeonGriggs/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitHub className="w-full" />
            <div className="sr-only">GitHub</div>
          </a>
          <a
            className={buttonClasses}
            href="https://www.youtube.com/@simeonGriggs/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <YouTube className="w-full" />
            <div className="sr-only">YouTube</div>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default Header
