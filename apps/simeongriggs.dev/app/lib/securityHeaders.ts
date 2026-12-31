import {SANITY_PROJECT_ID} from '@repo/constants'

// The Studio's Presentation tool shows the site in an iframe. X-Frame-Options
// cannot list allowed sites, so framing is controlled by frame-ancestors only.
const FRAME_ANCESTORS = [
  "'self'",
  'https://simeongriggs.sanity.studio',
  'https://www.sanity.io',
  'http://localhost:3333',
]

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
}

export function createNonce() {
  return btoa(
    String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))),
  )
}

export function contentSecurityPolicy(nonce: string) {
  const directives = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      `'nonce-${nonce}'`,
      // Cloudflare Web Analytics, which Cloudflare adds to pages itself
      'https://static.cloudflareinsights.com',
    ],
    // React style attributes, the banner animation and tldraw need inline styles
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      'https://cdn.sanity.io',
      'https://i.ytimg.com',
    ],
    // Videos copied from X
    'media-src': ["'self'", 'https://cdn.sanity.io'],
    'font-src': ["'self'", 'data:', 'https://cdn.tldraw.com'],
    'connect-src': [
      "'self'",
      'https://cdn.tldraw.com',
      'https://cloudflareinsights.com',
      // Draft previews in the Studio
      `https://${SANITY_PROJECT_ID}.api.sanity.io`,
    ],
    'frame-src': ['https://codesandbox.io', 'https://www.loom.com'],
    // The newsletter form posts to ConvertKit, which may redirect elsewhere,
    // and browsers check redirects against this list too
    'form-action': ["'self'", 'https:'],
    'frame-ancestors': FRAME_ANCESTORS,
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
  }

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}

export function withSecurityHeaders(response: Response) {
  // Copy first: responses read from the edge cache have immutable headers
  const secured = new Response(response.body, response)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    secured.headers.set(name, value)
  }
  return secured
}
