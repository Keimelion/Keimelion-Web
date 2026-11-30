'use client'

import { AppearancePicker } from '@/components/shared/appearance-picker'
import { BottomSheet } from '@/components/shared/bottom-sheet'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AppearanceSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AppearanceSheet({ open, onOpenChange }: AppearanceSheetProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('profile.appearance.title')}
      description={null}
    >
      <div className="mt-[18px] flex flex-col gap-4">
        <AppearancePicker label={t('profile.appearance.title')} />
        <p className="text-center text-[13px] leading-[19px] text-muted-foreground">
          {t('profile.appearance.system_note')}
        </p>
      </div>
    </BottomSheet>
  )
}
