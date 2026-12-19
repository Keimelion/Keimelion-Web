'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { exportMyDataArchive } from '@/data-access/users/users.api'
import { saveFile } from '@/lib/save-file'

const EXPORT_FILENAME = 'keimelion-export.zip'

export function useExportMyData(): UseMutationResult<void, Error, void> {
  return useMutation({
    mutationFn: downloadMyDataArchive,
    meta: { silent: true },
  })
}

async function downloadMyDataArchive(): Promise<void> {
  const archive = await exportMyDataArchive()
  saveFile(archive, EXPORT_FILENAME)
}
