import {MoonIcon, SunIcon} from '@heroicons/react/24/solid'
import type {FormEvent} from 'react'
import {useFetcher, useRouteLoaderData} from 'react-router'

import {buttonClasses} from '~/components/Header'
import type {loader as rootLoader} from '~/root'

export default function ThemeToggle() {
  const cookieToggle = useFetcher()
  const {themePreference} = useRouteLoaderData<typeof rootLoader>('root') ?? {}

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const isDarkMode =
      themePreference === `system`
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : themePreference === `dark`

    void cookieToggle.submit(
      {theme: isDarkMode ? `light` : `dark`},
      {method: 'post', action: '/resource/toggle-theme'},
    )
  }

  // CSS picks the icon and label, as the server doesn't know the system setting
  return (
    <cookieToggle.Form
      method="post"
      action="/resource/toggle-theme"
      onSubmit={handleSubmit}
    >
      <button
        type="submit"
        className={buttonClasses}
        disabled={cookieToggle.state === 'submitting'}
      >
        <SunIcon className="hidden h-auto w-full md:w-5 dark:block" />
        <MoonIcon className="h-auto w-full md:w-5 dark:hidden" />
        <span className="sr-only select-none">
          <span className="hidden dark:inline">Light</span>
          <span className="dark:hidden">Dark</span> Mode
        </span>
      </button>
    </cookieToggle.Form>
  )
}
