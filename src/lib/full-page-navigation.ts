let isLeaving = false

export function navigateWithFullReload(path: string): void {
  window.location.assign(path)
}

export function replaceWithFullReload(path: string): void {
  isLeaving = true
  window.addEventListener('pageshow', stopLeaving, { once: true })
  window.location.replace(path)
}

export function isLeavingPage(): boolean {
  return isLeaving
}

export function stopNavigation(): void {
  window.stop()
}

export function reloadPage(): void {
  window.location.reload()
}

function stopLeaving(): void {
  isLeaving = false
}
