export type PageSearchParams = Record<string, string | string[] | undefined>

export function appendSearch(pathname: string, search: string): string {
  return search === '' ? pathname : `${pathname}?${search}`
}

export function toSearch(searchParams: PageSearchParams): string {
  const search = new URLSearchParams()
  for (const [name, value] of Object.entries(searchParams)) {
    for (const entry of [value ?? []].flat()) search.append(name, entry)
  }
  return search.toString()
}
