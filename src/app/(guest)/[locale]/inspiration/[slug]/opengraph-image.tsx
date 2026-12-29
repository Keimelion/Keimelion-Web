import type { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import { PUBLIC_LIST_OG_IMAGE_SIZE } from '@/features/public-list/og-image/public-list-og-image'
import { renderPublicListOgImage } from '@/features/public-list/og-image/render-public-list-og-image'

export const size = PUBLIC_LIST_OG_IMAGE_SIZE
export const contentType = 'image/png'

interface InspirationImageProps {
  params: Promise<{ slug: string }>
}

export default async function InspirationImage({
  params,
}: InspirationImageProps): Promise<ImageResponse> {
  const page = await loadPublicListPage((await params).slug)
  if (page?.list.isInspiration !== true) notFound()
  return renderPublicListOgImage(page)
}
