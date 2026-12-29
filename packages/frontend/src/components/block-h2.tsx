import type {ReactNode, HTMLAttributes} from 'react'
import {clsx} from 'clsx'

interface BlockH2Props extends HTMLAttributes<HTMLHeadingElement> {
  children?: ReactNode
  dark?: boolean
}

export function BlockH2({
  children,
  className,
  dark = false,
  ...rest
}: BlockH2Props) {
  return (
    <h2
      data-dark={dark ? 'true' : undefined}
      className={clsx(
        'mt-12 mb-10 text-2xl/8 font-medium tracking-tight text-gray-950 first:mt-0 last:mb-0 data-dark:text-white dark:text-blue-100',
        className,
      )}
      {...rest}
    >
      {children}
    </h2>
  )
}
