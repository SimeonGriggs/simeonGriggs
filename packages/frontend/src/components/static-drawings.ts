/**
 * Drawings already exported to SVG, so articles don't have to download the
 * whole tldraw library (about 575 KB compressed) to show them.
 *
 * Each key is a hash of the drawing's document. Editing a drawing in the Studio
 * changes its hash, and the page goes back to rendering it live with tldraw.
 */
type StaticDrawing = {
  src: string
  alt: string
  width: number
  height: number
}

/** FNV-1a. Only needs to notice edits, so it isn't cryptographic. */
export function hashDocument(document: string) {
  let hash = 0x811c9dc5
  for (let i = 0; i < document.length; i++) {
    hash = Math.imul(hash ^ document.charCodeAt(i), 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

const STATIC_DRAWINGS: Record<string, StaticDrawing> = {
  '4d8ec37a': {
    src: '/drawings/init-install-value.svg',
    alt: 'Three boxes joined by arrows: init framework, install sanity, value!',
    width: 504,
    height: 217,
  },
  d6ebb930: {
    src: '/drawings/init-tailwind-install-value.svg',
    alt: 'The same three boxes, but the arrow from init framework now goes through a side-quest, install tailwind css, before reaching install sanity and value!',
    width: 504,
    height: 338,
  },
}

export function getStaticDrawing(document: string): StaticDrawing | undefined {
  return STATIC_DRAWINGS[hashDocument(document)]
}
