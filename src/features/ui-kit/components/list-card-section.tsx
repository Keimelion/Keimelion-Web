import { Progress } from '@/components/shared/progress'
import { ListCard } from '@/features/lists/components/list-card'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { buildSampleGifts, buildSampleList, LIST_CARD_SAMPLES } from '../list-card-samples'
import { KitSection } from './kit-section'
import { KitSpecimen } from './kit-specimen'

const SAMPLE_PROGRESS = { reserved: 6, wanted: 18 }

export async function ListCardSection(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <KitSection title={t('dev.kit.list_cards.title')} kicker={t('dev.kit.list_cards.kicker')}>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LIST_CARD_SAMPLES.map((sample) => (
          <ListCard
            key={sample.occasionSlug}
            list={buildSampleList(sample, t(sample.titleId))}
            occasion={{
              id: sample.occasionSlug,
              slug: sample.occasionSlug,
              label: t(sample.occasionLabelId),
              emoji: null,
            }}
            isJustCreated={false}
            isShared={sample.isShared}
            gifts={buildSampleGifts(sample)}
          />
        ))}
      </ul>
      <KitSpecimen label={t('dev.kit.list_cards.progress_label')}>
        <div className="w-full max-w-sm">
          <Progress
            value={SAMPLE_PROGRESS.reserved}
            max={SAMPLE_PROGRESS.wanted}
            label={t('dev.kit.list_cards.progress_label')}
            valueText={t('dev.kit.list_cards.progress_value', SAMPLE_PROGRESS)}
          />
        </div>
      </KitSpecimen>
    </KitSection>
  )
}
