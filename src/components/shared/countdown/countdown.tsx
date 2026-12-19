'use client'

import { motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { BowIcon } from '@/components/icons'
import { Confetti } from '@/components/shared/confetti'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { wiggle } from '@/lib/motion'
import { fromCalendarDate } from '@/lib/calendar-date'
import { cn } from '@/lib/utils'
import { claimDailyFlip, claimVisitCelebration } from './countdown-memory'
import { CountdownPhases, getCountdownState, toCalendarDayKey } from './countdown-state'
import type { CountdownPhase, CountdownState } from './countdown-state'
import { SplitFlapDigit } from './split-flap-digit'
import { useClaimAfterMount } from './use-claim-after-mount'
import { useClientToday } from './use-client-today'

interface CountdownProps {
  date: Date | null
  today: Date | null
  occasionKicker: string
  aside: React.ReactNode
  children: React.ReactNode
}

const PHASE_KICKER_IDS: Readonly<Partial<Record<CountdownPhase, MessageId>>> = {
  [CountdownPhases.NEAR]: 'common.countdown.near_kicker',
  [CountdownPhases.TOMORROW]: 'common.countdown.tomorrow_kicker',
  [CountdownPhases.TODAY]: 'common.countdown.today_kicker',
  [CountdownPhases.PAST]: 'common.countdown.past_kicker',
}

export function Countdown({
  date,
  today,
  occasionKicker,
  aside,
  children,
}: CountdownProps): React.JSX.Element {
  const t = useTranslate()
  const clientToday = useClientToday(today)
  if (date === null || clientToday === null) {
    return <CountdownFrame kicker={occasionKicker}>{children}</CountdownFrame>
  }
  const eventDay = fromCalendarDate(date)
  const state = getCountdownState(eventDay, clientToday)
  const kickerId = PHASE_KICKER_IDS[state.phase]
  return (
    <CountdownFrame kicker={kickerId === undefined ? occasionKicker : t(kickerId)}>
      {children}
      <CountdownValue
        state={state}
        eventDate={eventDay}
        eventDayKey={toCalendarDayKey(eventDay)}
        todayKey={toCalendarDayKey(clientToday)}
        aside={aside}
      />
    </CountdownFrame>
  )
}

interface CountdownFrameProps {
  kicker: string
  children: React.ReactNode
}

function CountdownFrame({ kicker, children }: CountdownFrameProps): React.JSX.Element {
  return (
    <div className="relative flex min-w-0 flex-col gap-2">
      <p className="font-hand text-[22px] leading-none font-semibold text-hand-on-paper lg:text-[26px]">
        {kicker}
      </p>
      {children}
    </div>
  )
}

interface CountdownValueProps {
  state: CountdownState
  eventDate: Date
  eventDayKey: string
  todayKey: string
  aside: React.ReactNode
}

function CountdownValue({
  state,
  eventDate,
  eventDayKey,
  todayKey,
  aside,
}: CountdownValueProps): React.JSX.Element {
  const t = useTranslate()
  switch (state.phase) {
    case CountdownPhases.FAR:
    case CountdownPhases.NEAR:
      return (
        <CountdownRow aside={aside}>
          <DaysLeft
            daysLeft={state.daysLeft}
            isNear={state.phase === CountdownPhases.NEAR}
            flipKey={`${eventDayKey}:${todayKey}`}
            claimFlip={() => claimDailyFlip(eventDayKey, todayKey)}
          />
        </CountdownRow>
      )
    case CountdownPhases.TOMORROW:
      return (
        <CountdownRow aside={aside}>
          <p className="flex items-center gap-2.5">
            <motion.span className="inline-flex text-brand" {...wiggle}>
              <BowIcon className="size-7" />
            </motion.span>
            <span className="font-display text-2xl font-extrabold tracking-[-0.035em]">
              {t('common.countdown.tomorrow')}
            </span>
          </p>
        </CountdownRow>
      )
    case CountdownPhases.TODAY:
      return <TheDay eventDate={eventDate} eventDayKey={eventDayKey} />
    case CountdownPhases.PAST:
      return <p className="text-sm">{t('common.countdown.past', { date: eventDate.getTime() })}</p>
    default:
      return state.phase satisfies never
  }
}

interface CountdownRowProps {
  aside: React.ReactNode
  children: React.ReactNode
}

function CountdownRow({ aside, children }: CountdownRowProps): React.JSX.Element {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      {children}
      {aside}
    </div>
  )
}

interface DaysLeftProps {
  daysLeft: number
  isNear: boolean
  flipKey: string
  claimFlip: () => boolean
}

function DaysLeft({ daysLeft, isNear, flipKey, claimFlip }: DaysLeftProps): React.JSX.Element {
  const t = useTranslate()
  const isFlipping = useClaimAfterMount(claimFlip, flipKey)
  const digits = Array.from(String(daysLeft))
  return (
    <p className="flex items-center gap-2">
      <span aria-hidden="true" className="inline-flex gap-[3px]">
        {digits.map((digit, column) => (
          <SplitFlapDigit
            key={`${String(digits.length)}-${String(column)}`}
            digit={Number(digit)}
            column={column}
            isRolling={isFlipping}
            isLarge={isNear}
          />
        ))}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'font-hand leading-none font-semibold text-hand-on-paper',
          isNear ? 'text-[21px]' : 'text-[17px] lg:text-[22px]',
        )}
      >
        {t('common.countdown.days_to_go', { count: daysLeft })}
      </span>
      <span className="sr-only">{t('common.countdown.days_to_go_label', { count: daysLeft })}</span>
    </p>
  )
}

interface TheDayProps {
  eventDate: Date
  eventDayKey: string
}

function TheDay({ eventDate, eventDayKey }: TheDayProps): React.JSX.Element {
  const t = useTranslate()
  const shouldCelebrate = useClaimAfterMount(() => claimVisitCelebration(eventDayKey), eventDayKey)
  const [hasCelebrated, setHasCelebrated] = useState(false)
  const endCelebration = useCallback(() => {
    setHasCelebrated(true)
  }, [])
  return (
    <>
      {shouldCelebrate && !hasCelebrated ? <Confetti onDone={endCelebration} /> : null}
      <p className="font-display text-2xl font-extrabold tracking-[-0.035em]">
        {t('common.countdown.today', { date: eventDate.getTime() })}
      </p>
      <p className="text-small">{t('common.countdown.today_note')}</p>
    </>
  )
}
