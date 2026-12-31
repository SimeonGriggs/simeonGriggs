type TweetTextPart = {text: string; href?: string}

// A link, then @name or #topic when it isn't part of a longer word
const LINKS =
  /https?:\/\/[^\s<>]*[^\s<>.,:;!?'")\]]|(?<![\p{L}\p{N}_@/.])@\w{1,15}\b|(?<![\p{L}\p{N}_&/])#[\p{L}\p{N}_]*[\p{L}_][\p{L}\p{N}_]*/gu

function getHref(match: string) {
  if (match.startsWith('@')) return `https://x.com/${match.slice(1)}`
  if (match.startsWith('#')) {
    return `https://x.com/hashtag/${encodeURIComponent(match.slice(1))}`
  }
  return match
}

/** Shortens a link the way X does. */
function getLabel(match: string) {
  if (!match.startsWith('http')) return match
  const label = match.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  return label.length > 32 ? `${label.slice(0, 31)}…` : label
}

export function splitTweetText(text: string): TweetTextPart[] {
  const parts: TweetTextPart[] = []
  let end = 0
  for (const {0: match, index} of text.matchAll(LINKS)) {
    if (index > end) parts.push({text: text.slice(end, index)})
    parts.push({text: getLabel(match), href: getHref(match)})
    end = index + match.length
  }
  if (end < text.length) parts.push({text: text.slice(end)})
  return parts
}

/** Links web addresses, names and topics in the plain text of a post. */
export function TweetText({text}: {text: string}) {
  let offset = 0
  return splitTweetText(text).map((part) => {
    const key = offset
    offset += part.text.length
    return part.href ? (
      <a
        key={key}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-500 hover:underline dark:text-blue-200"
      >
        {part.text}
      </a>
    ) : (
      <span key={key}>{part.text}</span>
    )
  })
}
