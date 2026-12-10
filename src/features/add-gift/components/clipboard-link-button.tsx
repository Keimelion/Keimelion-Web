'use client'

import { ClipboardLinkStates, useClipboardLink } from '@/features/add-gift/hooks/use-clipboard-link'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ClipboardLinkButtonProps {
  onUseLink: (url: string) => void
}

export function ClipboardLinkButton({
  onUseLink,
}: ClipboardLinkButtonProps): React.JSX.Element | null {
  const t = useTranslate()
  const clipboard = useClipboardLink()
  if (!clipboard.isSupported) return null
  const isNotFound = clipboard.state.type === ClipboardLinkStates.NOT_FOUND
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2">
      <button
        type="button"
        disabled={clipboard.state.type === ClipboardLinkStates.READING}
        onClick={() => {
          void pasteCopiedLink()
        }}
        className="touch-target cursor-pointer rounded-md text-sm font-bold text-brand underline underline-offset-4 outline-none focus-ring disabled:opacity-60"
      >
        {t('add_gift.clipboard.paste')}
      </button>
      <span role="status" className="text-small text-muted-foreground">
        {isNotFound ? t('add_gift.clipboard.not_found') : ''}
      </span>
    </span>
  )

  async function pasteCopiedLink(): Promise<void> {
    const url = await clipboard.check()
    if (url !== null) onUseLink(url)
  }
}
