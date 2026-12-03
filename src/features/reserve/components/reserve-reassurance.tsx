'use client'

import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ReserveReassuranceProps {
  ownerName: string | null
}

export function ReserveReassurance({ ownerName }: ReserveReassuranceProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const renderBold = (chunks: React.ReactNode[]): React.ReactNode => <strong>{chunks}</strong>
  return (
    <p className="text-[15px] leading-[22px]">
      {ownerName === null
        ? translateRich('reserve.sheet.reassurance_no_owner', { b: renderBold })
        : translateRich('reserve.sheet.reassurance', { owner: ownerName, b: renderBold })}
    </p>
  )
}
