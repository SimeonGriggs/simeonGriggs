import {toPlainText, type PortableTextBlock} from '@portabletext/react'
import {Link} from 'react-router'
import {scrollableKey} from '~/lib/scrollableId'

type TableOfContentsProps = {
  value: PortableTextBlock[]
}

export default function TableOfContents(props: TableOfContentsProps) {
  const headings = props.value
    .map((heading) => ({
      id: scrollableKey(heading._key ?? ''),
      // A heading with a link or code in it is split into several children
      title: toPlainText(heading).trim(),
    }))
    .filter((heading) => heading.title)

  return (
    <div className="sticky top-3">
      <ul className="grid grid-cols-1 gap-3">
        {headings.map((heading) => (
          <li
            key={heading.id}
            className="flex items-start gap-4 text-sm/6 text-balance text-gray-700 dark:text-blue-100"
          >
            <Link to={`#${heading.id}`}>{heading.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
