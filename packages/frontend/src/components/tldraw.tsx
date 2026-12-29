import type {PortableTextTypeComponentProps} from '@portabletext/react'
import {stegaClean} from '@sanity/client/stega'
import type {ComponentType} from 'react'
import {useEffect, useMemo, useState} from 'react'
import type {TldrawImageProps} from 'tldraw'

import {getStaticDrawing} from './static-drawings'

type TldrawValue = {
  _type: 'tldraw'
  _key?: string
  document: string | null
}

/**
 * Renders a Sanity `tldraw` block using tldraw's read-only `TldrawImage` (not the full editor).
 * The real `tldraw` package is loaded only in the browser so SSR / Cloudflare Worker bundles stay small.
 */
export default function TypeTldraw(
  props: PortableTextTypeComponentProps<TldrawValue>,
) {
  const value = useMemo(() => {
    if (!props.value || props.value._type !== 'tldraw') {
      return null
    }
    return props.value as TldrawValue
  }, [props.value])

  const document = value?.document ? stegaClean(value.document) : null
  const staticDrawing = useMemo(
    () => (document ? getStaticDrawing(document) : undefined),
    [document],
  )

  const snapshot = useMemo(() => {
    if (!document) return null
    try {
      return JSON.parse(document) as TldrawImageProps['snapshot']
    } catch {
      return null
    }
  }, [document])

  const needsTldraw = Boolean(snapshot && !staticDrawing)

  const [TldrawImage, setTldrawImage] =
    useState<ComponentType<TldrawImageProps> | null>(null)

  useEffect(() => {
    if (!needsTldraw) return

    let cancelled = false

    void (async () => {
      await import('tldraw/tldraw.css')
      const mod = await import('tldraw')
      if (!cancelled) {
        setTldrawImage(mod.TldrawImage)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [needsTldraw])

  if (staticDrawing) {
    return (
      <div className="not-prose relative -mx-4 border-t border-b border-gray-200 md:border dark:border-blue-700">
        <img {...staticDrawing} loading="lazy" className="h-auto w-full" />
      </div>
    )
  }

  if (!snapshot) {
    return null
  }

  if (!TldrawImage) {
    return (
      <div
        className="not-prose relative -mx-4 min-h-[12rem] border-t border-b border-gray-200 md:border dark:border-blue-700"
        aria-busy="true"
      >
        <div className="p-4 text-center text-gray-500">
          <p>Loading drawing…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="not-prose relative -mx-4 border-t border-b border-gray-200 md:border dark:border-blue-700">
      {/* tldraw 5 exports a blank image unless scale and padding are set */}
      <TldrawImage snapshot={snapshot} format="svg" scale={1} padding={32} />
    </div>
  )
}
