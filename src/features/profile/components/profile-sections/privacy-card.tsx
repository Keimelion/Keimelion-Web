import { DeleteAccountCard } from '@/features/privacy/components/delete-account'
import { DownloadDataCard } from '@/features/privacy/components/download-data'
import { PrivacyCardLayouts } from '@/features/privacy/privacy-card-layouts'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ProfileSectionCard } from './profile-section-card'

interface PrivacyCardProps {
  userId: string
}

export function PrivacyCard({ userId }: PrivacyCardProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ProfileSectionCard
      id={ProfileSectionIds.PRIVACY}
      title={t('profile.sections.privacy')}
      kicker={null}
    >
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-[18px]">
        <DownloadDataCard layout={PrivacyCardLayouts.TILE} />
        <DeleteAccountCard layout={PrivacyCardLayouts.TILE} userId={userId} />
      </div>
    </ProfileSectionCard>
  )
}
