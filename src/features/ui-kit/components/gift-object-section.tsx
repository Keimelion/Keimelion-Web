'use client'

import { useId, useState } from 'react'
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
} from '@/features/inspiration/components/open-gift-art'
import type {
  GiftContents,
  GiftObjectName,
  TapCounts,
} from '@/features/inspiration/components/open-gift-art'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { KitSection } from './kit-section'
import { KitSpecimen } from './kit-specimen'
import { ReplayStage } from './replay-stage'

const GIFT_OBJECT_LABEL_IDS: Readonly<Record<GiftObjectName, MessageId>> = {
  [TallObjects.LAMP]: 'dev.kit.gift_objects.lamp',
  [TallObjects.BALLOONS]: 'dev.kit.gift_objects.balloons',
  [TallObjects.UKULELE]: 'dev.kit.gift_objects.ukulele',
  [TallObjects.PINWHEEL]: 'dev.kit.gift_objects.pinwheel',
  [MainObjects.TEDDY_BEAR]: 'dev.kit.gift_objects.teddy_bear',
  [MainObjects.RABBIT]: 'dev.kit.gift_objects.rabbit',
  [MainObjects.ROBOT]: 'dev.kit.gift_objects.robot',
  [MainObjects.CAKE]: 'dev.kit.gift_objects.cake',
  [RareObjects.CHAMELEON]: 'dev.kit.gift_objects.chameleon',
  [SmallObjects.PLANT]: 'dev.kit.gift_objects.plant',
  [SmallObjects.BOOKS]: 'dev.kit.gift_objects.books',
  [SmallObjects.BALL]: 'dev.kit.gift_objects.ball',
  [SmallObjects.LETTER]: 'dev.kit.gift_objects.letter',
  [SmallObjects.CAMERA]: 'dev.kit.gift_objects.camera',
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
  { labelId: 'dev.kit.gift_objects.opening', contents: null },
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
  const [photos, setPhotos] = useState<readonly TapCounts[]>([])

  const [counts, setCounts] = useState<TapCounts>({})

  function recordTap(tappedName: GiftObjectName): void {
    setCounts((current) => ({ ...current, [tappedName]: (current[tappedName] ?? 0) + 1 }))
    if (tappedName === SmallObjects.CAMERA) setPhotos((current) => [...current, {}])
  }

  return (
    <KitSpecimen label={t(GIFT_OBJECT_LABEL_IDS[name])}>
      <svg aria-hidden="true" viewBox="-80 -200 160 204" className="w-full overflow-visible">
        <defs>
          <clipPath id={aboveRimId}>
            <rect x="-120" y="-2000" width="240" height="2000" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${aboveRimId})`}>
          <TappableObject name={name} onTap={recordTap} />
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
