import Link from 'next/link'
import { DownloadIcon, TrashIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ProfileSectionCard } from './profile-section-card'

export function PrivacyCard(): React.JSX.Element {
  const t = useTranslate()
  return (
    <ProfileSectionCard
      id={ProfileSectionIds.PRIVACY}
      title={t('profile.sections.privacy')}
      kicker={null}
    >
      <div className="grid grid-cols-2 gap-[18px]">
        <div className="flex flex-col items-start gap-2 rounded-[18px] bg-surface p-[18px]">
          <h3 className="flex items-center gap-2 font-sans text-body font-bold tracking-normal">
            <DownloadIcon className="size-[18px]" />
            {t('profile.privacy.download_title')}
          </h3>
          <p className="text-small text-muted-foreground">
            {t('profile.privacy.download_description')}
          </p>
          <Button variant="ghost" size="sm" asChild>
            <Link href={AppPaths.PROFILE_PRIVACY}>{t('profile.privacy.download_action')}</Link>
          </Button>
        </div>
        <div className="flex flex-col items-start gap-2 rounded-[18px] border-[1.5px] border-danger/30 p-[18px]">
          <h3 className="flex items-center gap-2 font-sans text-body font-bold tracking-normal text-danger">
            <TrashIcon className="size-[18px]" />
            {t('profile.privacy.delete_title')}
          </h3>
          <p className="text-small text-muted-foreground">
            {t('profile.privacy.delete_description')}
          </p>
          <Button variant="danger" size="sm" asChild>
            <Link href={AppPaths.PROFILE_PRIVACY}>{t('profile.privacy.delete_action')}</Link>
          </Button>
        </div>
      </div>
    </ProfileSectionCard>
  )
}
