import type {PortableTextTypeComponentProps} from '@portabletext/react'
import {stegaClean} from '@sanity/client/stega'
import type {Language} from 'prism-react-renderer'
import {lazy, Suspense} from 'react'

// The highlighter is the largest library on the site. The server sends code
// already highlighted, so browsers can fetch it last, and only for pages with code
const Prism = lazy(() => import('./prism'))

type TypeCodeValue = {
  code: string
  language: string
  highlightedLines: number[]
}

export function TypeCode(props: PortableTextTypeComponentProps<TypeCodeValue>) {
  const {code, highlightedLines} = props.value
  const language =
    props.value.language === 'groq' ? 'json' : props.value.language

  return code ? (
    <Suspense fallback={<PlainCode code={code} />}>
      <Prism
        code={code}
        language={language as Language}
        highlightedLines={highlightedLines ? highlightedLines : []}
      />
    </Suspense>
  ) : null
}

/** The same size as highlighted code, so nothing moves when that replaces it. */
function PlainCode({code}: {code: string}) {
  return (
    <pre className="overflow-auto rounded-lg bg-blue-900 p-4 text-sm/loose text-blue-50 shadow-xs lg:rounded-tr-4xl">
      <code translate="no">{stegaClean(code).trim()}</code>
    </pre>
  )
}
