'use client'

import { useMemo, useRef, useState } from 'react'
import { DownloadIcon } from '@/components/icons'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import type { EditorList } from '@/features/list-editor/list-editor'
import { QrCard } from '@/features/share/components/qr-card'
import { downloadQrPng } from '@/features/share/qr-png'
import { buildShareLink } from '@/features/share/share'
import { buildListPrintPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError } from '@/lib/notify'

const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener'
const PNG_FILE_SUFFIX = '-qr.png'

interface QrDialogProps {
  list: EditorList
  occasionSlug: string | null
  onClose: () => void
}

export function QrDialog({ list, occasionSlug, onClose }: QrDialogProps): React.JSX.Element {
  const t = useTranslate()
  const link = useMemo(() => buildShareLink(list.slug), [list.slug])
  const qrCodeRef = useRef<SVGSVGElement>(null)
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('share.qr.title')}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <div className="flex justify-center py-2">
        <QrCard
          listTitle={list.title}
          occasionSlug={occasionSlug}
          link={link}
          className=""
          qrCodeRef={qrCodeRef}
        />
      </div>
      <QrDownloads
        listId={list.id}
        pngFileName={`${list.slug}${PNG_FILE_SUFFIX}`}
        qrCodeRef={qrCodeRef}
      />
    </ResponsiveDialog>
  )
}

interface QrDownloadsProps {
  listId: string
  pngFileName: string
  qrCodeRef: React.RefObject<SVGSVGElement | null>
}

function QrDownloads({ listId, pngFileName, qrCodeRef }: QrDownloadsProps): React.JSX.Element {
  const t = useTranslate()
  const [isExporting, setIsExporting] = useState(false)
  const downloadPng = async (): Promise<void> => {
    const qrCode = qrCodeRef.current
    if (qrCode === null) return
    setIsExporting(true)
    try {
      await downloadQrPng(qrCode, pngFileName)
    } catch {
      notifyError({ title: t('share.qr.png_failed') })
    } finally {
      setIsExporting(false)
    }
  }
  return (
    <div className="flex gap-2">
      <Button asChild className="flex-1">
        <a href={buildListPrintPath(listId)} target={NEW_TAB_TARGET} rel={NEW_TAB_REL}>
          <DownloadIcon />
          {t('share.qr.download_pdf')}
        </a>
      </Button>
      <Button
        variant="ghost"
        className="flex-1"
        isLoading={isExporting}
        onClick={() => {
          void downloadPng()
        }}
      >
        <span className="sr-only">{t('share.qr.download_png_prefix')}</span> {t('share.qr.png')}
      </Button>
    </div>
  )
}
