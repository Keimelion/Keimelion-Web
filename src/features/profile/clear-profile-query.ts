import { AppPaths } from '@/lib/app-paths'

export function clearProfileQuery(): void {
  const { search, hash } = window.location
  if (search === '' && hash === '') return
  window.history.replaceState(null, '', AppPaths.PROFILE)
}
