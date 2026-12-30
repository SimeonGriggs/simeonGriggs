import {ClipboardIcon} from '@heroicons/react/24/outline'
import {stegaClean} from '@sanity/client/stega'
import clsx from 'clsx'
import type {Language, RenderProps} from 'prism-react-renderer'
import {Highlight} from 'prism-react-renderer'
import {useMemo, useRef, useState} from 'react'
import {useCopyToClipboard} from 'usehooks-ts'

import {simeonGriggsTheme} from './simeon-griggs-theme'

type PrismProps = {
  code: string
  language?: Language
  highlightedLines?: number[]
}

export default function Prism(props: PrismProps) {
  const {language} = props
  const highlightedLines = useMemo(
    () => new Set(props.highlightedLines),
    [props.highlightedLines],
  )
  const code = useMemo(() => stegaClean(props.code), [props.code])

  const [buttonLabel, setButtonLabel] = useState<`Copy` | `Copied`>(`Copy`)
  const copyButtonRef = useRef<HTMLButtonElement>(null)
  const [, copy] = useCopyToClipboard()

  const handleCopy = async () => {
    // False when the browser blocks the clipboard
    if (!(await copy(code.trim()))) return

    setButtonLabel(`Copied`)

    setTimeout(() => {
      setButtonLabel(`Copy`)
      if (copyButtonRef.current) {
        copyButtonRef.current.blur()
      }
    }, 3000)
  }

  if (!code) {
    return null
  }

  const lineCount = code.split('\n').length

  return (
    <div className="relative">
      <button
        className="absolute right-0 bottom-0 flex items-center gap-1 bg-blue-500 px-3 py-2 font-mono text-xs text-white transition-colors duration-500 ease-in-out hover:bg-blue-600 focus:bg-white focus:text-blue-500"
        onClick={() => void handleCopy()}
        ref={copyButtonRef}
      >
        <ClipboardIcon className="h-auto w-4" />
        {buttonLabel}
      </button>
      <Highlight
        code={code.trim()}
        language={language || 'markup'}
        theme={simeonGriggsTheme}
      >
        {({
          className,
          style,
          tokens,
          getLineProps,
          getTokenProps,
        }: RenderProps) => (
          <pre
            // Lets keyboard users scroll long lines in every browser
            tabIndex={0}
            className={clsx(
              className,
              lineCount < 2 && `pb-8`,
              `overflow-auto rounded-lg p-4 text-sm/loose shadow-xs lg:rounded-tr-4xl`,
            )}
            style={style}
          >
            <code translate="no">
              {tokens.map((line, tokenI) => {
                const lineProps = getLineProps({line})
                const isHighlighted = highlightedLines.has(tokenI + 1)

                return (
                  <div
                    key={tokenI}
                    {...lineProps}
                    className={clsx(
                      lineProps.className,
                      'w-max min-w-full pr-8',
                      isHighlighted && `bg-blue-700 px-4 md:-mx-8 md:px-8`,
                    )}
                  >
                    {line.map((token, lineI) => (
                      <span key={lineI} {...getTokenProps({token})} />
                    ))}
                  </div>
                )
              })}
            </code>
          </pre>
        )}
      </Highlight>
    </div>
  )
}
