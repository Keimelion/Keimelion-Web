import { OccasionIcon } from '@/components/shared/occasion-icon'
import {
  QUIET_ICON_CLASS_NAME,
  QuietPlaceholder,
} from '@/features/lists/components/quiet-placeholder'
import { FULL_ROW_ITEM_PROPS } from '@/features/lists/components/lists-section'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { OccasionShapes } from '@/lib/occasions/occasion-shape'

export function SharedQuietPlaceholder(): React.JSX.Element {
  const t = useTranslate()
  return (
    <li {...FULL_ROW_ITEM_PROPS} className="w-full min-w-0 lg:col-span-3">
      <QuietPlaceholder
        paper={OccasionPapers.ROSE}
        icon={<OccasionIcon shape={OccasionShapes.CLOUD} className={QUIET_ICON_CLASS_NAME} />}
        title={t('lists.overview.shared_quiet_title')}
        body={t('lists.overview.shared_quiet_body')}
      />
    </li>
  )
}
