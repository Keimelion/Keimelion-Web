'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { RegisterResponseParsed } from '@keimelion/sdk/schemas'
import { saveSession } from '@/data-access/_shared/auth-storage'
import { register } from '@/data-access/auth/auth.api'
import type { SignupInput } from '@/features/auth/auth.input-schemas'
import { AppPaths } from '@/lib/app-paths'

export function useSignup(
  returnPath: string | null,
): UseMutationResult<string, Error, SignupInput> {
  return useMutation({
    mutationFn: async (input: SignupInput) =>
      openSessionAfterSignup(await register(input), returnPath),
    meta: { silent: true },
  })
}

function openSessionAfterSignup(
  { accessToken, refreshToken, user }: RegisterResponseParsed,
  returnPath: string | null,
): string {
  saveSession(accessToken, refreshToken, user)
  return returnPath ?? AppPaths.NEW_LIST
}
