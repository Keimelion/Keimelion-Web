import { create } from 'zustand'

export const SignInNoticeKinds = {
  PROVIDER_LINKED: 'provider_linked',
  PROVIDER_UNLINKED: 'provider_unlinked',
  PROVIDER_ADDED: 'provider_added',
  PASSWORD_SET: 'password_set',
} as const

export type SignInNoticeKind = (typeof SignInNoticeKinds)[keyof typeof SignInNoticeKinds]

export interface SignInNotice {
  kind: SignInNoticeKind
  providerName: string
}

interface SignInNoticeState {
  notice: SignInNotice | null
}

const useSignInNoticeStore = create<SignInNoticeState>()(() => ({ notice: null }))

export function useSignInNotice(): SignInNotice | null {
  return useSignInNoticeStore((state) => state.notice)
}

export function showSignInNotice(notice: SignInNotice): void {
  useSignInNoticeStore.setState({ notice })
}

export function clearSignInNotice(): void {
  useSignInNoticeStore.setState({ notice: null })
}
