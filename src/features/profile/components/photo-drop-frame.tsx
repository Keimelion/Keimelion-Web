'use client'

import { CameraIcon } from '@/components/icons'
import { useTranslate } from '@/lib/i18n/use-translate'

interface PhotoDropFrameProps {
  isDragging: boolean
  onPick: () => void
}

export function PhotoDropFrame({ isDragging, onPick }: PhotoDropFrameProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <button
      type="button"
      data-dragging={isDragging || undefined}
      className="mx-auto flex aspect-square w-full max-w-[340px] lg:max-w-none cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-rule-strong bg-sunken p-6 text-center transition-colors outline-none focus-ring hover:border-brand data-dragging:border-brand data-dragging:bg-brand-soft"
      onClick={onPick}
    >
      <span
        aria-hidden="true"
        className="mb-1 flex size-16 items-center justify-center rounded-pill bg-raised text-brand"
      >
        <CameraIcon className="size-7" />
      </span>
      <span className="font-bold text-ink">{t('profile.photo.choose')}</span>
      <span className="text-small text-ink pointer-coarse:hidden">
        {t('profile.photo.drop_hint')}
      </span>
    </button>
  )
}
