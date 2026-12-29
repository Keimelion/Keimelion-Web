import Link from 'next/link'
import { AppLink } from '@/components/shared/app-link'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface InspirationEmptyStateProps {
  title: string
  description: string
  occasionTypeId: string | null
  isSignedIn: boolean
  hasIndexLink: boolean
}

export async function InspirationEmptyState({
  title,
  description,
  occasionTypeId,
  isSignedIn,
  hasIndexLink,
}: InspirationEmptyStateProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <EmptyState
      kicker={t('inspiration.empty.kicker')}
      title={title}
      description={description}
      action={
        <div className="flex w-full flex-col gap-2.5 pt-1.5 sm:w-auto sm:flex-row">
          <Button asChild>
            <Link href={buildStartListPath({ occasionTypeId, isSignedIn })}>
              {t('inspiration.empty.create')}
            </Link>
          </Button>
          {hasIndexLink ? (
            <Button asChild variant="ghost">
              <AppLink href={AppPaths.INSPIRATION}>{t('inspiration.empty.all_occasions')}</AppLink>
            </Button>
          ) : null}
        </div>
      }
    />
  )
}
