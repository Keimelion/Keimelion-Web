import { ProfileLinkRow } from '@/features/profile/components/profile-mobile/profile-rows'
import { LEGAL_PAGES, LEGAL_PAGE_DETAILS } from '@/features/legal/legal-pages'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function LegalIndex(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <nav aria-label={t('legal.nav_label')} className="lg:hidden">
      <ul className="overflow-hidden rounded-[20px] bg-raised">
        {LEGAL_PAGES.map((page) => (
          <ProfileLinkRow
            key={page}
            href={LEGAL_PAGE_DETAILS[page].path}
            icon={LEGAL_PAGE_DETAILS[page].icon}
            label={t(LEGAL_PAGE_DETAILS[page].titleId)}
            detail={t(LEGAL_PAGE_DETAILS[page].descriptionId)}
            trailing={null}
            isDanger={false}
          />
        ))}
      </ul>
    </nav>
  )
}
