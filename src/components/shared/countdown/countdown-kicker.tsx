'use client'

import { fromCalendarDate } from '@/lib/calendar-date'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { CountdownPhases, getCountdownState } from './countdown-state'
import type { CountdownPhase } from './countdown-state'
import { useClientToday } from './use-client-today'

const PHASE_KICKER_IDS: Readonly<Partial<Record<CountdownPhase, MessageId>>> = {
  [CountdownPhases.NEAR]: 'common.countdown.near_kicker',
  [CountdownPhases.TOMORROW]: 'common.countdown.tomorrow_kicker',
  [CountdownPhases.TODAY]: 'common.countdown.today_kicker',
  [CountdownPhases.PAST]: 'common.countdown.past_kicker',
}

interface CountdownKickerProps {
  date: Date | null
  today: Date | null
  occasionKicker: string
  className?: string | undefined
}

export function CountdownKicker({
  date,
  today,
  occasionKicker,
  className,
}: CountdownKickerProps): React.JSX.Element {
  const t = useTranslate()
  const clientToday = useClientToday(today)
  const kickerId = resolvePhaseKickerId(date, clientToday)
  return (
    <p
      className={cn(
        'font-hand text-[22px] leading-none font-semibold text-hand-on-paper lg:text-[26px]',
        className,
      )}
    >
      {kickerId === null ? occasionKicker : t(kickerId)}
    </p>
  )
}

function resolvePhaseKickerId(date: Date | null, today: Date | null): MessageId | null {
  if (date === null || today === null) return null
  return PHASE_KICKER_IDS[getCountdownState(fromCalendarDate(date), today).phase] ?? null
}
