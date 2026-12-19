import { z } from 'zod'
import { createExtensionCode } from '@/data-access/auth/auth.api'

export const EXTENSION_ID = process.env.NEXT_PUBLIC_EXTENSION_ID ?? ''

export const ExtensionMessageTypes = {
  GET_SESSION_STATUS: 'keimelion/get-session-status',
  OPEN_SESSION: 'keimelion/open-session',
} as const

const sessionStatusSchema = z.object({ needsSession: z.boolean() })

interface ExtensionRuntime {
  sendMessage: (extensionId: string, message: unknown) => Promise<unknown>
}

interface BrowserGlobal {
  chrome?: { runtime?: Partial<ExtensionRuntime> }
}

export async function offerSessionToExtension(extensionId: string): Promise<void> {
  const runtime = findExtensionRuntime()
  if (runtime === null) return
  try {
    const status = sessionStatusSchema.safeParse(
      await runtime.sendMessage(extensionId, { type: ExtensionMessageTypes.GET_SESSION_STATUS }),
    )
    if (!status.success || !status.data.needsSession) return
    const { code } = await createExtensionCode()
    await runtime.sendMessage(extensionId, { type: ExtensionMessageTypes.OPEN_SESSION, code })
  } catch {
    return
  }
}

function findExtensionRuntime(): ExtensionRuntime | null {
  const runtime = (globalThis as BrowserGlobal).chrome?.runtime
  if (typeof runtime?.sendMessage !== 'function') return null
  return runtime as ExtensionRuntime
}
