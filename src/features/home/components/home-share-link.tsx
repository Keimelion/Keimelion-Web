'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CheckIcon, LinkIcon } from '@/components/icons'
import { QrCode } from '@/features/share/components/qr-code'
import { useLoopReplay } from '@/features/home/hooks/use-loop-replay'
import { useTranslate } from '@/lib/i18n/use-translate'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const SHARE_REPLAY_MS = 5000
const COPY_DELAY_MS = 1600
const EXAMPLE_LIST_URL = 'https://keimelion.app/l/lea-axel'

export function HomeShareLink(): React.JSX.Element {
  const t = useTranslate()
  const replay = useLoopReplay(SHARE_REPLAY_MS)
  return (
    <HomeFeatureSection
      titleId="home-share-title"
      kicker={t('home.share.kicker')}
      title={t('home.share.title')}
      text={t('home.share.text')}
      artSide={HomeArtSides.LEFT}
      isRaised={false}
      art={
        <HomeArtPanel paper={OccasionPapers.ROSE}>
          <div className="flex flex-col items-center gap-2 rounded-[22px] bg-raised p-4 shadow-float">
            <QrCode
              value={EXAMPLE_LIST_URL}
              label={t('home.share.qr_label')}
              className="size-[150px] lg:size-[170px]"
              ref={null}
            />
            <span className="font-hand text-xl leading-5 font-semibold text-hand">
              {t('home.hero_art.couple')}
            </span>
          </div>
          <ShareLinkPill key={replay} />
        </HomeArtPanel>
      }
    />
  )
}

function useIsCopied(): boolean {
  const shouldReduceMotion = useShouldReduceMotion()
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (shouldReduceMotion) return undefined
    const timer = window.setTimeout(() => {
      setIsCopied(true)
    }, COPY_DELAY_MS)
    return (): void => {
      window.clearTimeout(timer)
    }
  }, [shouldReduceMotion])

  return isCopied
}

function ShareLinkPill(): React.JSX.Element {
  const t = useTranslate()
  const isCopied = useIsCopied()
  return (
    <span className="flex max-w-full items-center gap-2.5 rounded-pill bg-raised py-2 pr-2 pl-4 text-ink shadow-card">
      <LinkIcon className="size-4 shrink-0" />
      <span className="min-w-0 truncate font-mono text-sm">{t('home.share.link_example')}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(isCopied)}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: MotionDurations.S, ease: MotionEasings.SPRING }}
          className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-brand px-3 py-1 text-xs font-semibold text-on-brand"
        >
          {isCopied ? <CheckIcon className="size-3.5" /> : null}
          {isCopied ? t('home.share.copied') : t('home.share.copy')}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
