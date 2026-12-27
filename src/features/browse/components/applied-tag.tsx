'use client'

import { CloseIcon } from '@/components/icons'
import { useCatalogTags } from '@/features/browse/hooks/use-catalog-tags'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AppliedTagProps {
  tagSlug: string
  onRemove: () => void
}

export function AppliedTag({ tagSlug, onRemove }: AppliedTagProps): React.JSX.Element {
  const t = useTranslate()
  const tagsQuery = useCatalogTags()
  const tagName = tagsQuery.data?.find(({ slug }) => slug === tagSlug)?.name ?? tagSlug
  return (
    <button
      type="button"
      onClick={onRemove}
      className="touch-target inline-flex h-[34px] max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-pill bg-inverse pr-2 pl-3.5 text-sm font-bold text-on-inverse transition-press outline-none focus-ring active:scale-[0.96]"
    >
      <span className="sr-only">{t('browse.filters.remove')}</span>{' '}
      <span className="truncate">{tagName}</span>
      <CloseIcon className="size-3 shrink-0" />
    </button>
  )
}
