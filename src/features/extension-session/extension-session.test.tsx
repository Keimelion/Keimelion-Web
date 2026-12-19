import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ExtensionMessageTypes, offerSessionToExtension } from './extension-session'
import type * as ExtensionSessionModule from './extension-session'

const authApi = vi.hoisted(() => ({
  createExtensionCode: vi.fn<() => Promise<{ code: string; expiresAt: Date }>>(),
}))
const signedInUser = vi.hoisted(() => ({ useSignedInUserId: vi.fn<() => string | null>() }))
const extensionId = vi.hoisted(() => ({ value: 'extension-id' }))

vi.mock('@/data-access/auth/auth.api', () => authApi)
vi.mock('@/features/auth/hooks/use-signed-in-user-id', () => signedInUser)
vi.mock('./extension-session', async (importOriginal) => ({
  ...(await importOriginal<typeof ExtensionSessionModule>()),
  get EXTENSION_ID(): string {
    return extensionId.value
  },
}))

const { useExtensionSessionOffer } = await import('./hooks/use-extension-session-offer')

const EXTENSION_ID = 'abcdefghijklmnopabcdefghijklmnop'
const CODE = 'c'.repeat(64)
const LEA_ID = '6f1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c90'
const SAM_ID = '2b3c4d5e-6f70-4812-9a3b-4c5d6e7f8091'

function installExtension(answers: unknown[]): ReturnType<typeof vi.fn> {
  const sendMessage = vi.fn()
  for (const answer of answers) sendMessage.mockResolvedValueOnce(answer)
  vi.stubGlobal('chrome', { runtime: { sendMessage } })
  return sendMessage
}

beforeEach(() => {
  vi.clearAllMocks()
  authApi.createExtensionCode.mockResolvedValue({ code: CODE, expiresAt: new Date() })
  extensionId.value = 'extension-id'
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('offerSessionToExtension', () => {
  it('sends a fresh code to an extension that needs a session', async () => {
    const sendMessage = installExtension([{ needsSession: true }, { isSignedIn: true }])

    await offerSessionToExtension(EXTENSION_ID)

    expect(sendMessage.mock.calls).toEqual([
      [EXTENSION_ID, { type: ExtensionMessageTypes.GET_SESSION_STATUS }],
      [EXTENSION_ID, { type: ExtensionMessageTypes.OPEN_SESSION, code: CODE }],
    ])
  })

  it('creates no code when the extension is already signed in', async () => {
    const sendMessage = installExtension([{ needsSession: false }])

    await offerSessionToExtension(EXTENSION_ID)

    expect(sendMessage).toHaveBeenCalledOnce()
    expect(authApi.createExtensionCode).not.toHaveBeenCalled()
  })

  it('creates no code when the extension answers something else', async () => {
    installExtension([{ needsSession: 'yes' }])

    await offerSessionToExtension(EXTENSION_ID)

    expect(authApi.createExtensionCode).not.toHaveBeenCalled()
  })

  it('does nothing when no extension can be reached from the page', async () => {
    await expect(offerSessionToExtension(EXTENSION_ID)).resolves.toBeUndefined()

    expect(authApi.createExtensionCode).not.toHaveBeenCalled()
  })

  it('stays silent when the extension is not installed', async () => {
    const sendMessage = vi.fn().mockRejectedValue(new Error('Could not establish connection'))
    vi.stubGlobal('chrome', { runtime: { sendMessage } })

    await expect(offerSessionToExtension(EXTENSION_ID)).resolves.toBeUndefined()
    expect(authApi.createExtensionCode).not.toHaveBeenCalled()
  })

  it('stays silent when the code cannot be created', async () => {
    const sendMessage = installExtension([{ needsSession: true }])
    authApi.createExtensionCode.mockRejectedValue(new Error('offline'))

    await expect(offerSessionToExtension(EXTENSION_ID)).resolves.toBeUndefined()
    expect(sendMessage).toHaveBeenCalledOnce()
  })
})

describe('useExtensionSessionOffer', () => {
  it('asks the extension once per signed-in user', async () => {
    const sendMessage = installExtension([{ needsSession: false }, { needsSession: false }])
    signedInUser.useSignedInUserId.mockReturnValue(LEA_ID)

    const { rerender } = renderHook(() => {
      useExtensionSessionOffer()
    })
    rerender()
    signedInUser.useSignedInUserId.mockReturnValue(SAM_ID)
    rerender()

    await vi.waitFor(() => {
      expect(sendMessage).toHaveBeenCalledTimes(2)
    })
  })

  it('does not ask while signed out', () => {
    const sendMessage = installExtension([])
    signedInUser.useSignedInUserId.mockReturnValue(null)

    renderHook(() => {
      useExtensionSessionOffer()
    })

    expect(sendMessage).not.toHaveBeenCalled()
  })

  it('does not ask when no extension id is configured', () => {
    const sendMessage = installExtension([])
    extensionId.value = ''
    signedInUser.useSignedInUserId.mockReturnValue(LEA_ID)

    renderHook(() => {
      useExtensionSessionOffer()
    })

    expect(sendMessage).not.toHaveBeenCalled()
  })
})
