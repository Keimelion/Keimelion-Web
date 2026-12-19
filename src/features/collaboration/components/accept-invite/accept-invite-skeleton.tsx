import { Skeleton } from '@/components/ui/skeleton'
import { useTranslate } from '@/lib/i18n/use-translate'

export function AcceptInviteSkeleton(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">{t('invites.accept.loading')}</span>
      <Skeleton className="h-[164px] w-full rounded-[26px]" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-12 w-full rounded-pill" />
    </div>
  )
}
