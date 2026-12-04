'use client'

import { DownloadIcon } from '@/components/icons'
import { PrivacyActionCard } from '@/features/privacy/components/privacy-action-card'
import { PrivacyCardLayouts } from '@/features/privacy/privacy-card-layouts'
import type { PrivacyCardLayout } from '@/features/privacy/privacy-card-layouts'
import { useTranslate } from '@/lib/i18n/use-translate'
import { DownloadDataButton } from './download-data-button'

interface DownloadDataCardProps {
  layout: PrivacyCardLayout
}

export function DownloadDataCard({ layout }: DownloadDataCardProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <PrivacyActionCard
      layout={layout}
      isDanger={false}
      icon={DownloadIcon}
      title={t('profile.privacy.download_title')}
      description={t('privacy.download.description')}
      action={
        <DownloadDataButton
          label={t('privacy.download.action')}
          size={layout === PrivacyCardLayouts.PAGE ? 'md' : 'sm'}
        />
      }
    />
  )
}
