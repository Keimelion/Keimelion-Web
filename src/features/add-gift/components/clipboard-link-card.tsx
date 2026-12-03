'use client'

import { LinkIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ClipboardLinkStates, useClipboardLink } from '@/features/add-gift/hooks/use-clipboard-link'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ClipboardLinkCardProps {
  onUseLink: (url: string) => void
}

export function ClipboardLinkCard({ onUseLink }: ClipboardLinkCardProps): React.JSX.Element | null {
  const t = useTranslate()
  const clipboard = useClipboardLink()
  if (!clipboard.isSupported) return null
  const { state } = clipboard
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-field bg-sunken p-3">
      <span
        aria-hidden="true"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-raised text-ink"
      >
        <LinkIcon className="size-5" />
      </span>
      <p role="status" className="flex min-w-0 flex-1 flex-col text-small">
        {state.type === ClipboardLinkStates.FOUND ? (
          <>
            <span className="text-muted-foreground">{t('add_gift.clipboard.found')}</span>
            <span className="truncate font-mono text-xs text-ink">{state.url}</span>
          </>
        ) : (
          <span className="text-muted-foreground">
            {state.type === ClipboardLinkStates.NOT_FOUND
              ? t('add_gift.clipboard.not_found')
              : t('add_gift.clipboard.prompt')}
          </span>
        )}
      </p>
      {state.type === ClipboardLinkStates.FOUND ? (
        <Button
          size="sm"
          onClick={() => {
            onUseLink(state.url)
          }}
        >
          {t('add_gift.clipboard.use')}
        </Button>
      ) : (
        <Button
          size="sm"
          variant="ghost"
          isLoading={state.type === ClipboardLinkStates.READING}
          onClick={() => void clipboard.check()}
        >
          {t('add_gift.clipboard.check')}
        </Button>
      )}
    </div>
  )
}
