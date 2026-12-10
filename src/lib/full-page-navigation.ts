export function navigateWithFullReload(path: string): void {
  window.location.assign(path)
}

export function reloadPage(): void {
  window.location.reload()
}
