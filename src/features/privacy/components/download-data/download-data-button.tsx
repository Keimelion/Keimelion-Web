'use client'

import { Button } from '@/components/ui/button'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { useExportMyData } from '@/features/privacy/hooks/use-export-my-data'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError, notifySuccess } from '@/lib/notify'

interface DownloadDataButtonProps {
  label: string
  size: 'md' | 'sm'
}

export function DownloadDataButton({ label, size }: DownloadDataButtonProps): React.JSX.Element {
  const t = useTranslate()
  const exportMyData = useExportMyData()
  const download = (): void => {
    exportMyData.mutate(undefined, {
      onSuccess: () => {
        notifySuccess({ title: t('privacy.download.done') })
      },
      onError: (error) => {
        notifyError({
          title: t('privacy.download.failed'),
          description: t(resolveRequestErrorId(error)),
        })
      },
    })
  }
  return (
    <Button variant="ghost" size={size} isLoading={exportMyData.isPending} onClick={download}>
      {label}
    </Button>
  )
}
