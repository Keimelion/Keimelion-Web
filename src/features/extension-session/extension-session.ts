import { z } from 'zod'
import { createExtensionCode } from '@/data-access/auth/auth.api'
import {
  ExtensionPresences,
  markExtensionAbsentIfUnknown,
  setExtensionPresence,
} from '@/lib/extension-presence'

export const EXTENSION_ID = process.env.NEXT_PUBLIC_EXTENSION_ID ?? ''
export const EXTENSION_ANSWER_TIMEOUT_MS = 1500

export const ExtensionMessageTypes = {
  GET_SESSION_STATUS: 'keimelion/get-session-status',
  OPEN_SESSION: 'keimelion/open-session',
} as const

const sessionStatusSchema = z.object({ needsSession: z.boolean() })

type SessionStatus = z.infer<typeof sessionStatusSchema>

interface ExtensionRuntime {
  sendMessage: (extensionId: string, message: unknown) => Promise<unknown>
}

interface BrowserGlobal {
  chrome?: { runtime?: Partial<ExtensionRuntime> }
}

export async function offerSessionToExtension(extensionId: string): Promise<void> {
  const runtime = findExtensionRuntime()
  const status = runtime === null ? null : await askSessionStatus(runtime, extensionId)
  setExtensionPresence(status === null ? ExtensionPresences.ABSENT : ExtensionPresences.INSTALLED)
  if (runtime === null || !status?.needsSession) return
  try {
    const { code } = await createExtensionCode()
    await runtime.sendMessage(extensionId, { type: ExtensionMessageTypes.OPEN_SESSION, code })
  } catch {
    return
  }
}

async function askSessionStatus(
  runtime: ExtensionRuntime,
  extensionId: string,
): Promise<SessionStatus | null> {
  const timeoutId = setTimeout(markExtensionAbsentIfUnknown, EXTENSION_ANSWER_TIMEOUT_MS)
  try {
    const answer = await runtime.sendMessage(extensionId, {
      type: ExtensionMessageTypes.GET_SESSION_STATUS,
    })
    return sessionStatusSchema.safeParse(answer).data ?? null
  } catch {
    return null
  } finally {
    clearTimeout(timeoutId)
  }
}

function findExtensionRuntime(): ExtensionRuntime | null {
  const runtime = (globalThis as BrowserGlobal).chrome?.runtime
  if (typeof runtime?.sendMessage !== 'function') return null
  return runtime as ExtensionRuntime
}
