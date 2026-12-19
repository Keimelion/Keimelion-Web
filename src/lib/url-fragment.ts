const LINK_TOKEN_PARAM = 'token'
const URL_FRAGMENT_PREFIX = '#'

export function takeUrlFragment(): string {
  const { pathname, search, hash } = window.location
  if (hash !== '') window.history.replaceState(window.history.state, '', `${pathname}${search}`)
  return hash
}

export function readLinkToken(urlFragment: string): string | null {
  return readFragmentParams(urlFragment).get(LINK_TOKEN_PARAM)
}

export function buildLinkTokenFragment(token: string): string {
  return `${URL_FRAGMENT_PREFIX}${new URLSearchParams({ [LINK_TOKEN_PARAM]: token }).toString()}`
}

export function hasLinkToken(urlFragment: string): boolean {
  return readFragmentParams(urlFragment).has(LINK_TOKEN_PARAM)
}

function readFragmentParams(urlFragment: string): URLSearchParams {
  const fragment = urlFragment.startsWith(URL_FRAGMENT_PREFIX) ? urlFragment.slice(1) : urlFragment
  return new URLSearchParams(fragment)
}
