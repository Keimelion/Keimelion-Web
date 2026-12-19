import { Skeleton } from '@/components/ui/skeleton'
import { useTranslate } from '@/lib/i18n/use-translate'

const SKELETON_ROW_KEYS = ['first', 'second', 'third'] as const

export function PickerSkeleton(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">{t('browse.picker.loading')}</span>
      {SKELETON_ROW_KEYS.map((rowKey) => (
        <Skeleton key={rowKey} className="h-16 w-full rounded-[18px]" />
      ))}
    </div>
  )
}
