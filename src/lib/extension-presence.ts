import { create } from 'zustand'

export const ExtensionPresences = {
  UNKNOWN: 'unknown',
  INSTALLED: 'installed',
  ABSENT: 'absent',
} as const

export type ExtensionPresence = (typeof ExtensionPresences)[keyof typeof ExtensionPresences]

interface ExtensionPresenceState {
  presence: ExtensionPresence
}

export const useExtensionPresenceStore = create<ExtensionPresenceState>()(() => ({
  presence: ExtensionPresences.UNKNOWN,
}))

export function useExtensionPresence(): ExtensionPresence {
  return useExtensionPresenceStore((state) => state.presence)
}

export function setExtensionPresence(presence: ExtensionPresence): void {
  useExtensionPresenceStore.setState({ presence })
}

export function markExtensionAbsentIfUnknown(): void {
  const { presence } = useExtensionPresenceStore.getState()
  if (presence !== ExtensionPresences.UNKNOWN) return
  setExtensionPresence(ExtensionPresences.ABSENT)
}
