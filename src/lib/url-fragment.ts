const LINK_TOKEN_PARAM = 'token'
const URL_FRAGMENT_PREFIX = '#'

export function takeUrlFragment(): string {
  const { pathname, search, hash } = window.location
  if (hash !== '') window.history.replaceState(window.history.state, '', `${pathname}${search}`)
  return hash
}

export function readLinkToken(urlFragment: string): string | null {
  const fragment = urlFragment.startsWith(URL_FRAGMENT_PREFIX) ? urlFragment.slice(1) : urlFragment
  return new URLSearchParams(fragment).get(LINK_TOKEN_PARAM)
}
