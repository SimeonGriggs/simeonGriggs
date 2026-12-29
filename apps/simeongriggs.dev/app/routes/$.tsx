// Without a matching route the root loader does not run, and the error page
// would ignore the visitor's dark mode choice
export function loader() {
  throw new Response(null, {status: 404})
}

export default function NotFound() {
  return null
}
