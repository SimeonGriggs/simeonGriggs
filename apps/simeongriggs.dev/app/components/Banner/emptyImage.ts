/**
 * Both banners are in the page and CSS hides one of them, but browsers download
 * hidden images too. Each banner's <picture> uses this transparent pixel at the
 * screen sizes where the other one shows.
 */
export const EMPTY_IMAGE =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
