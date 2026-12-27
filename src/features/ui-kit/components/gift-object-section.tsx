'use client'

import { useId } from 'react'
import {
  GiftPhotos,
  LampLight,
  MainObjects,
  OpenGiftArt,
  RareObjects,
  SmallObjects,
  TallObjects,
  TappableObject,
  isLampLit,
  useTapLog,
} from '@/features/inspiration/components/open-gift-art'
import type { GiftContents, GiftObjectName } from '@/features/inspiration/components/open-gift-art'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionSlugs, getOccasionPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { KitSection } from './kit-section'
import { KitSpecimen } from './kit-specimen'
import { ReplayStage } from './replay-stage'

const GIFT_OBJECT_LABEL_IDS: Readonly<Record<GiftObjectName, MessageId>> = {
  [TallObjects.LAMP]: 'dev.kit.gift_objects.lamp',
  [TallObjects.BALLOONS]: 'dev.kit.gift_objects.balloons',
  [TallObjects.UKULELE]: 'dev.kit.gift_objects.ukulele',
  [TallObjects.PINWHEEL]: 'dev.kit.gift_objects.pinwheel',
  [TallObjects.VASE]: 'dev.kit.gift_objects.vase',
  [TallObjects.CHAMPAGNE]: 'dev.kit.gift_objects.champagne',
  [TallObjects.GIRAFFE]: 'dev.kit.gift_objects.giraffe',
  [TallObjects.CUCKOO_CLOCK]: 'dev.kit.gift_objects.cuckoo_clock',
  [TallObjects.RUG]: 'dev.kit.gift_objects.rug',
  [MainObjects.TEDDY_BEAR]: 'dev.kit.gift_objects.teddy_bear',
  [MainObjects.RABBIT]: 'dev.kit.gift_objects.rabbit',
  [MainObjects.ROBOT]: 'dev.kit.gift_objects.robot',
  [MainObjects.CAKE]: 'dev.kit.gift_objects.cake',
  [MainObjects.COOKING_POT]: 'dev.kit.gift_objects.cooking_pot',
  [MainObjects.RETRO_TV]: 'dev.kit.gift_objects.retro_tv',
  [MainObjects.BACKPACK]: 'dev.kit.gift_objects.backpack',
  [MainObjects.JACK_IN_THE_BOX]: 'dev.kit.gift_objects.jack_in_the_box',
  [MainObjects.GLOBE]: 'dev.kit.gift_objects.globe',
  [MainObjects.TOASTER]: 'dev.kit.gift_objects.toaster',
  [MainObjects.LOVEBIRDS]: 'dev.kit.gift_objects.lovebirds',
  [RareObjects.CHAMELEON]: 'dev.kit.gift_objects.chameleon',
  [SmallObjects.PLANT]: 'dev.kit.gift_objects.plant',
  [SmallObjects.BOOKS]: 'dev.kit.gift_objects.books',
  [SmallObjects.BALL]: 'dev.kit.gift_objects.ball',
  [SmallObjects.LETTER]: 'dev.kit.gift_objects.letter',
  [SmallObjects.CAMERA]: 'dev.kit.gift_objects.camera',
  [SmallObjects.BABY_BOTTLE]: 'dev.kit.gift_objects.baby_bottle',
  [SmallObjects.ROLLER_SKATE]: 'dev.kit.gift_objects.roller_skate',
  [SmallObjects.PARTY_POPPER]: 'dev.kit.gift_objects.party_popper',
  [SmallObjects.COMPASS]: 'dev.kit.gift_objects.compass',
  [SmallObjects.RING_BOX]: 'dev.kit.gift_objects.ring_box',
  [SmallObjects.HOUSE_KEYS]: 'dev.kit.gift_objects.house_keys',
  [SmallObjects.BABY_RATTLE]: 'dev.kit.gift_objects.baby_rattle',
}
const OBJECT_NAMES: readonly GiftObjectName[] = [
  ...Object.values(TallObjects),
  ...Object.values(MainObjects),
  ...Object.values(RareObjects),
  ...Object.values(SmallObjects),
]

interface GiftScene {
  labelId: MessageId
  contents: GiftContents | null
}

const SCENES: readonly GiftScene[] = [
  {
    labelId: 'dev.kit.gift_objects.wind_scene',
    contents: {
      tall: [TallObjects.PINWHEEL, TallObjects.BALLOONS],
      main: [MainObjects.CAKE],
      small: [SmallObjects.PLANT, SmallObjects.LETTER],
    },
  },
  {
    labelId: 'dev.kit.gift_objects.flash_scene',
    contents: {
      tall: [TallObjects.LAMP, TallObjects.UKULELE],
      main: [MainObjects.RABBIT],
      small: [SmallObjects.CAMERA, SmallObjects.BALL],
    },
  },
  {
    labelId: 'dev.kit.gift_objects.night_scene',
    contents: {
      tall: [TallObjects.LAMP, TallObjects.BALLOONS],
      main: [RareObjects.CHAMELEON],
      small: [SmallObjects.PLANT, SmallObjects.CAMERA],
    },
  },
  {
    labelId: 'dev.kit.gift_objects.cork_scene',
    contents: {
      tall: [TallObjects.CHAMPAGNE, TallObjects.BALLOONS],
      main: [MainObjects.LOVEBIRDS],
      small: [SmallObjects.RING_BOX, SmallObjects.CAMERA],
    },
  },
  {
    labelId: 'dev.kit.gift_objects.dance_scene',
    contents: {
      tall: [TallObjects.GIRAFFE, TallObjects.LAMP],
      main: [MainObjects.TEDDY_BEAR],
      small: [SmallObjects.BABY_RATTLE, SmallObjects.BABY_BOTTLE],
    },
  },
  {
    labelId: 'dev.kit.gift_objects.fright_scene',
    contents: {
      tall: [TallObjects.UKULELE, TallObjects.BALLOONS],
      main: [MainObjects.JACK_IN_THE_BOX],
      small: [SmallObjects.ROLLER_SKATE, SmallObjects.LETTER],
    },
  },
  { labelId: 'dev.kit.gift_objects.opening', contents: null },
]

const OCCASION_SCENES: readonly { labelId: MessageId; occasionSlug: OccasionSlug }[] = [
  { labelId: 'dev.kit.gift_objects.wedding_scene', occasionSlug: OccasionSlugs.WEDDING },
  { labelId: 'dev.kit.gift_objects.birth_scene', occasionSlug: OccasionSlugs.BIRTH },
  { labelId: 'dev.kit.gift_objects.birthday_scene', occasionSlug: OccasionSlugs.BIRTHDAY },
  { labelId: 'dev.kit.gift_objects.first_home_scene', occasionSlug: OccasionSlugs.FIRST_HOME },
  { labelId: 'dev.kit.gift_objects.other_scene', occasionSlug: OccasionSlugs.OTHER },
]

const SAMPLE_CONTENTS: GiftContents = {
  tall: [TallObjects.LAMP, TallObjects.BALLOONS],
  main: [MainObjects.TEDDY_BEAR],
  small: [SmallObjects.PLANT, SmallObjects.LETTER],
}
const CAMERA_TOP = { x: 0, y: -54 }
const PHOTO_SPOTS = [{ x: -52, y: 2, degrees: -7 }]

export function GiftObjectSection(): React.JSX.Element {
  const t = useTranslate()
  return (
    <KitSection title={t('dev.kit.gift_objects.title')} kicker={t('dev.kit.gift_objects.kicker')}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {OBJECT_NAMES.map((name) => (
          <GiftObjectSpecimen key={name} name={name} />
        ))}
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        {SCENES.map(({ labelId, contents }) => (
          <KitSpecimen key={labelId} label={t(labelId)}>
            <ReplayStage animationName={t(labelId)} onReplay={null} className="max-w-[450px]">
              <OpenGiftArt className="w-full" {...(contents === null ? {} : { contents })} />
            </ReplayStage>
          </KitSpecimen>
        ))}
        {OCCASION_SCENES.map(({ labelId, occasionSlug }) => (
          <KitSpecimen key={labelId} label={t(labelId)}>
            <ReplayStage animationName={t(labelId)} onReplay={null} className="max-w-[450px]">
              <OpenGiftArt
                className="w-full"
                occasionSlug={occasionSlug}
                stagePaper={getOccasionPaper(occasionSlug)}
              />
            </ReplayStage>
          </KitSpecimen>
        ))}
      </div>
    </KitSection>
  )
}

interface GiftObjectSpecimenProps {
  name: GiftObjectName
}

function GiftObjectSpecimen({ name }: GiftObjectSpecimenProps): React.JSX.Element {
  const t = useTranslate()
  const aboveRimId = useId()
  const { counts, photos, nudges, recordTap } = useTapLog()

  return (
    <KitSpecimen label={t(GIFT_OBJECT_LABEL_IDS[name])}>
      <svg aria-hidden="true" viewBox="-80 -200 160 204" className="w-full overflow-visible">
        <defs>
          <clipPath id={aboveRimId}>
            <rect x="-120" y="-2000" width="240" height="2000" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${aboveRimId})`}>
          <TappableObject name={name} taps={counts[name] ?? 0} nudges={nudges} onTap={recordTap} />
          <LampLight isLit={isLampLit(counts)} />
        </g>
        <rect x="-80" width="160" height="4" rx="2" className="fill-rule-strong" />
        <GiftPhotos
          photos={photos}
          contents={SAMPLE_CONTENTS}
          cameraTop={CAMERA_TOP}
          spots={PHOTO_SPOTS}
        />
      </svg>
    </KitSpecimen>
  )
}
