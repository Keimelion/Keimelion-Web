'use client'

import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { ExtensionScene } from '@/components/shared/extension-scene'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

export function HomeAddGifts(): React.JSX.Element {
  const t = useTranslate()
  return (
    <HomeFeatureSection
      titleId="home-add-title"
      kicker={t('home.add.kicker')}
      title={t('home.add.title')}
      text={t('home.add.text')}
      artSide={HomeArtSides.RIGHT}
      isRaised
      art={
        <HomeArtPanel paper={OccasionPapers.MINT}>
          <ExtensionScene isPlaying />
        </HomeArtPanel>
      }
    />
  )
}
