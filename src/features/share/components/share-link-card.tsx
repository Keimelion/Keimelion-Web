'use client'

import { ListVisibilities } from '@keimelion/sdk/enums'
import { useId, useMemo, useState } from 'react'
import { LockIcon, QrCodeIcon, ShareIcon } from '@/components/icons'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { CopyField } from '@/components/shared/copy-field'
import { Button } from '@/components/ui/button'
import { askAboutMoment } from '@/features/feedback/feedback-moments'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { VisibilityTag } from '@/features/share/components/visibility-tag'
import { useSetListVisibility } from '@/features/share/hooks/use-set-list-visibility'
import { useShareGate } from '@/features/share/hooks/use-share-gate'
import type { ShareGate } from '@/features/share/hooks/use-share-gate'
import { buildShareLink, isListPublic, shareNatively } from '@/features/share/share'
import { FeedbackMoments } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface ShareLinkCardProps {
  list: EditorList
  role: EditorRole
  paper: OccasionPaper
  hasNativeShare: boolean
  onOpenQrCode: () => void
}

export function ShareLinkCard({
  list,
  role,
  paper,
  hasNativeShare,
  onOpenQrCode,
}: ShareLinkCardProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const link = useMemo(() => buildShareLink(list.slug), [list.slug])
  const isOwner = role === EditorRoles.OWNER
  const isPublic = isListPublic(list.visibility)
  const setVisibility = useSetListVisibility(list.id)
  const gate = useShareGate({
    isGated: isOwner && !isPublic,
    onAccept: () => {
      setVisibility.mutate(ListVisibilities.PUBLIC)
    },
  })
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col gap-2.5 rounded-field p-3.5 text-ink',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={titleId} className="font-sans text-sm font-bold tracking-normal">
          {t('share.link.title')}
        </h3>
        <VisibilityTag visibility={list.visibility} />
      </div>
      <CopyField
        value={link.url}
        displayValue={link.shortLabel}
        label={t('share.link.label')}
        onCopyRequest={(copy) => {
          gate.request(() => {
            void copyAndAskAboutIt(copy)
          })
        }}
      />
      {!isOwner && !isPublic ? (
        <p className="text-[13px] leading-[18px]">{t('share.link.editor_private_hint')}</p>
      ) : null}
      {hasNativeShare ? (
        <NativeShareButton listTitle={list.title} url={link.url} gate={gate} />
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="light"
          size="sm"
          onClick={() => {
            gate.request(onOpenQrCode)
          }}
        >
          <QrCodeIcon />
          {t('share.qr.open')}
        </Button>
        {isOwner && isPublic ? <MakePrivateButton listId={list.id} /> : null}
      </div>
      <MakePublicDialog gate={gate} />
    </section>
  )
}

interface NativeShareButtonProps {
  listTitle: string
  url: string
  gate: ShareGate
}

function NativeShareButton({ listTitle, url, gate }: NativeShareButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      className="w-full"
      onClick={() => {
        gate.request(() => {
          void shareAndAskAboutIt({
            title: listTitle,
            text: t('share.native.text', { title: listTitle }),
            url,
          })
        })
      }}
    >
      <ShareIcon />
      {t('share.native.button')}
    </Button>
  )
}

async function copyAndAskAboutIt(copy: () => Promise<boolean>): Promise<void> {
  if (await copy()) askAboutMoment(FeedbackMoments.FIRST_SHARE)
}

async function shareAndAskAboutIt(shareData: ShareData): Promise<void> {
  if (await shareNatively(shareData)) askAboutMoment(FeedbackMoments.FIRST_SHARE)
}

interface MakePublicDialogProps {
  gate: ShareGate
}

function MakePublicDialog({ gate }: MakePublicDialogProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ConfirmDialog
      open={gate.isAsking}
      onOpenChange={(open) => {
        if (!open) gate.dismiss()
      }}
      title={t('share.make_public.title')}
      description={t('share.make_public.description')}
      confirmLabel={t('share.make_public.confirm')}
      cancelLabel={null}
      tone={ConfirmTones.DEFAULT}
      isPending={false}
      onConfirm={gate.accept}
    />
  )
}

interface MakePrivateButtonProps {
  listId: string
}

function MakePrivateButton({ listId }: MakePrivateButtonProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirming, setIsConfirming] = useState(false)
  const setVisibility = useSetListVisibility(listId)
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setIsConfirming(true)
        }}
      >
        <LockIcon />
        {t('share.make_private.open')}
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={t('share.make_private.title')}
        description={t('share.make_private.description')}
        confirmLabel={t('share.make_private.confirm')}
        cancelLabel={null}
        tone={ConfirmTones.DEFAULT}
        isPending={false}
        onConfirm={() => {
          setVisibility.mutate(ListVisibilities.PRIVATE)
          setIsConfirming(false)
        }}
      />
    </>
  )
}
