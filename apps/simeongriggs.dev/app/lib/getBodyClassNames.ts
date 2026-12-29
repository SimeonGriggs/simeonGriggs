export type ThemePreference = 'dark' | 'light' | 'system'

/** `dark:` classes apply to `dark`, and to `system` when the visitor's system is dark. */
export function getBodyClassNames(themePreference: ThemePreference): string {
  return `transition-colors duration-1000 ease-in-out min-h-screen selection:bg-blue-500 selection:text-white ${themePreference} bg-white dark:bg-blue-950 dark:text-white`
}
