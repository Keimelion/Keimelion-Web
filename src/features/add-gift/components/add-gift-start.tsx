'use client'

import Link from 'next/link'
import { EditIcon } from '@/components/icons'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import { ClipboardLinkCard } from '@/features/add-gift/components/clipboard-link-card'
import { ProductUrlField } from '@/features/add-gift/components/product-url-field'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AddGiftStartProps {
  onReadLink: (url: string) => void
  onFillByHand: () => void
}

export function AddGiftStart({ onReadLink, onFillByHand }: AddGiftStartProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <ClipboardLinkCard onUseLink={onReadLink} />
      <ProductUrlField
        defaultUrl=""
        submitLabel={t('add_gift.link.submit')}
        isBusy={false}
        className=""
        onSubmitUrl={onReadLink}
      />
      <p className="my-1 flex items-center gap-2.5 text-small text-muted-foreground">
        <span aria-hidden="true" className="h-px flex-1 bg-rule" />
        {t('add_gift.choose.or')}
        <span aria-hidden="true" className="h-px flex-1 bg-rule" />
      </p>
      <Button variant="ghost" className="w-full" onClick={onFillByHand}>
        <EditIcon />
        {t('add_gift.choose.by_hand')}
      </Button>
      <p className="mt-1 text-center text-small text-muted-foreground">
        {t('add_gift.choose.ideas')}{' '}
        <Link href={AppPaths.BROWSE} className={INLINE_LINK_CLASS_NAME}>
          {t('add_gift.choose.browse')}
        </Link>
      </p>
    </div>
  )
}
