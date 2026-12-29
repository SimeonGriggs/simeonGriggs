import {VisualEditing} from '@sanity/visual-editing/react-router'
import {useCallback} from 'react'
import {Form, useSubmit} from 'react-router'

/** Click-to-edit overlays, live refresh, and a way out of preview. */
export default function PreviewTools() {
  const submit = useSubmit()

  const handlePerspectiveChange = useCallback(
    (perspective: string | string[]) => {
      void submit(
        {perspective: String(perspective)},
        {action: '/resource/preview', method: 'post', navigate: false},
      )
    },
    [submit],
  )

  // Studio has its own controls, so only offer the button outside its iframe
  const isInStudio = window.self !== window.top

  return (
    <>
      <VisualEditing onPerspectiveChange={handlePerspectiveChange} />
      {isInStudio ? null : (
        <Form
          action="/resource/preview"
          method="post"
          className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2"
        >
          <button
            type="submit"
            className="rounded-full bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
          >
            Exit preview
          </button>
        </Form>
      )}
    </>
  )
}
