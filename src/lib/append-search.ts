export function appendSearch(pathname: string, search: string): string {
  return search === '' ? pathname : `${pathname}?${search}`
}
