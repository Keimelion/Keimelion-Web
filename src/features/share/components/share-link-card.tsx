'use client'

import { ListVisibilities } from '@keimelion/sdk/enums'
import { useId, useMemo, useState } from 'react'
import { ExternalIcon, EyeIcon, LockIcon, QrCodeIcon, ShareIcon } from '@/components/icons'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { CopyField } from '@/components/shared/copy-field'
import { Button } from '@/components/ui/button'
import { askAboutMoment } from '@/features/feedback/feedback-moments'
import { useListItems } from '@/features/list-editor/hooks/use-list-items'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { VisibilityTag } from '@/features/share/components/visibility-tag'
import { useSetListVisibility } from '@/features/share/hooks/use-set-list-visibility'
import { buildShareLink, copyShareLink, isListPublic, shareNatively } from '@/features/share/share'
import { buildGuestPreviewPath } from '@/lib/app-paths'
import { FeedbackMoments } from '@/lib/feedback'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifySuccess } from '@/lib/notify'
import { NEW_TAB_TARGET } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

interface ShareLinkCardProps {
  list: EditorList
  role: EditorRole
  hasNativeShare: boolean
  isInPanel: boolean
  onOpenQrCode: () => void
}

export function ShareLinkCard({
  list,
  role,
  hasNativeShare,
  isInPanel,
  onOpenQrCode,
}: ShareLinkCardProps): React.JSX.Element {
  const titleId = useId()
  const isOwner = role === EditorRoles.OWNER
  const isPublic = isListPublic(list.visibility)
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex flex-col gap-2.5 text-ink',
        !isInPanel && 'rounded-field bg-sunken p-3.5',
        isInPanel && !isPublic && 'rounded-[18px] bg-surface p-4',
        isInPanel && isPublic && 'gap-3',
      )}
    >
      {isPublic ? (
        <PublicLink
          list={list}
          isOwner={isOwner}
          titleId={titleId}
          hasNativeShare={hasNativeShare}
          isInPanel={isInPanel}
          onOpenQrCode={onOpenQrCode}
        />
      ) : (
        <PrivateNotice list={list} isOwner={isOwner} titleId={titleId} />
      )}
    </section>
  )
}

interface PublicLinkProps {
  list: EditorList
  isOwner: boolean
  titleId: string
  hasNativeShare: boolean
  isInPanel: boolean
  onOpenQrCode: () => void
}

function PublicLink({
  list,
  isOwner,
  titleId,
  hasNativeShare,
  isInPanel,
  onOpenQrCode,
}: PublicLinkProps): React.JSX.Element {
  const t = useTranslate()
  const link = useMemo(() => buildShareLink(list.slug), [list.slug])
  return (
    <>
      <div className={cn('flex items-center justify-between gap-2', isInPanel && 'sr-only')}>
        <h3 id={titleId} className="font-sans text-sm font-bold tracking-normal">
          {t('share.link.title')}
        </h3>
        {isInPanel ? null : <VisibilityTag visibility={list.visibility} />}
      </div>
      <CopyField
        value={link.url}
        displayValue={link.shortLabel}
        label={t('share.link.label')}
        onCopyRequest={(copy) => {
          void copyAndAskAboutIt(copy)
        }}
      />
      {hasNativeShare ? <NativeShareButton listTitle={list.title} url={link.url} /> : null}
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" size="sm" onClick={onOpenQrCode}>
          <QrCodeIcon />
          {t('share.qr.open')}
        </Button>
        <Button asChild variant="ghost" size="sm">
          <a href={buildGuestPreviewPath(list.slug)} target={NEW_TAB_TARGET} rel="noreferrer">
            <EyeIcon />
            {t('share.guest_view')}
            <ExternalIcon />
            <span className="sr-only">{t('share.guest_view_new_tab')}</span>
          </a>
        </Button>
      </div>
      {isOwner ? <MakePrivateLine listId={list.id} /> : null}
    </>
  )
}

interface PrivateNoticeProps {
  list: EditorList
  isOwner: boolean
  titleId: string
}

function PrivateNotice({ list, isOwner, titleId }: PrivateNoticeProps): React.JSX.Element {
  const t = useTranslate()
  const itemsQuery = useListItems(list.id)
  if (itemsQuery.data?.items.length === 0) {
    return (
      <>
        <h3
          id={titleId}
          className="flex items-center gap-2 font-sans text-base font-bold tracking-normal"
        >
          <LockIcon aria-hidden="true" className="size-[18px]" />
          {t('share.private.title')}
        </h3>
        <p className="text-sm leading-5 text-muted-foreground">{t('share.private.empty_body')}</p>
      </>
    )
  }
  return (
    <>
      <h3
        id={titleId}
        className="flex items-center gap-2 font-sans text-base font-bold tracking-normal"
      >
        <LockIcon aria-hidden="true" className="size-[18px]" />
        {t('share.private.title')}
      </h3>
      <p className="text-sm leading-5 text-muted-foreground">
        {t(isOwner ? 'share.private.owner_body' : 'share.private.editor_body')}
      </p>
      {isOwner ? <MakePublicAndCopyButton list={list} /> : null}
    </>
  )
}

interface MakePublicAndCopyButtonProps {
  list: EditorList
}

function MakePublicAndCopyButton({ list }: MakePublicAndCopyButtonProps): React.JSX.Element {
  const t = useTranslate()
  const setVisibility = useSetListVisibility(list.id)
  return (
    <Button
      size="sm"
      className="w-full"
      isLoading={setVisibility.isPending}
      onClick={() => {
        void makePublicThenCopy(setVisibility.mutateAsync, list.slug)
      }}
    >
      {t('share.private.make_public_and_copy')}
    </Button>
  )
}

async function makePublicThenCopy(
  makePublic: (visibility: typeof ListVisibilities.PUBLIC) => Promise<unknown>,
  slug: string,
): Promise<void> {
  try {
    await makePublic(ListVisibilities.PUBLIC)
  } catch {
    return
  }
  const isCopied = await copyShareLink(slug)
  notifySuccess({
    title: translate('share.visibility.made_public'),
    description: translate(
      isCopied ? 'share.private.link_copied' : 'share.visibility.made_public_description',
    ),
  })
  if (isCopied) askAboutMoment(FeedbackMoments.FIRST_SHARE)
}

interface NativeShareButtonProps {
  listTitle: string
  url: string
}

function NativeShareButton({ listTitle, url }: NativeShareButtonProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button
      className="w-full"
      onClick={() => {
        void shareAndAskAboutIt({
          title: listTitle,
          text: t('share.native.text', { title: listTitle }),
          url,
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

interface MakePrivateLineProps {
  listId: string
}

function MakePrivateLine({ listId }: MakePrivateLineProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirming, setIsConfirming] = useState(false)
  const setVisibility = useSetListVisibility(listId)
  return (
    <>
      <p className="text-[13px] leading-[18px] text-muted-foreground">
        <button
          type="button"
          className="touch-target rounded-sm font-bold text-ink underline decoration-1 underline-offset-2 outline-none focus-ring"
          onClick={() => {
            setIsConfirming(true)
          }}
        >
          {t('share.make_private.open')}
        </button>{' '}
        {t('share.make_private.warning')}
      </p>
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
          void makePrivateThenAnnounce(setVisibility.mutateAsync)
          setIsConfirming(false)
        }}
      />
    </>
  )
}

async function makePrivateThenAnnounce(
  makePrivate: (visibility: typeof ListVisibilities.PRIVATE) => Promise<unknown>,
): Promise<void> {
  try {
    await makePrivate(ListVisibilities.PRIVATE)
  } catch {
    return
  }
  notifySuccess({ title: translate('share.visibility.made_private') })
}
