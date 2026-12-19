import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  LEGAL_VERSION,
} from '@/features/legal/legal-pages'
import { fromCalendarDate } from '@/lib/calendar-date'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

const MAILTO_PREFIX = 'mailto:'

interface LegalContactProps {
  className: string | null
}

export async function LegalContact({ className }: LegalContactProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-field p-3.5 text-[13px] leading-[19px] text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--rule)]',
        className,
      )}
    >
      <p className="font-bold text-ink">{t('legal.contact.title')}</p>
      <a
        href={`${MAILTO_PREFIX}${LEGAL_CONTACT_EMAIL}`}
        className="w-fit rounded-sm font-bold text-brand underline-offset-4 outline-none hover:underline focus-ring"
      >
        {LEGAL_CONTACT_EMAIL}
      </a>
      <p className="font-mono text-[11px]">
        {t('legal.contact.updated', {
          date: fromCalendarDate(new Date(LEGAL_LAST_UPDATED)).getTime(),
          version: LEGAL_VERSION,
        })}
      </p>
    </div>
  )
}
