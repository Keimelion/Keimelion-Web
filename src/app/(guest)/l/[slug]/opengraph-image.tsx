import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import {
  PUBLIC_LIST_OG_IMAGE_SIZE,
  PublicListOgImage,
} from '@/features/public-list/og-image/public-list-og-image'
import { translateListKicker } from '@/features/public-list/public-list'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

export const size = PUBLIC_LIST_OG_IMAGE_SIZE
export const contentType = 'image/png'

interface PublicListImageProps {
  params: Promise<{ slug: string }>
}

export default async function PublicListImage({
  params,
}: PublicListImageProps): Promise<ImageResponse> {
  const page = await loadPublicListPage((await params).slug)
  if (page === null) notFound()
  const t = await getServerTranslate()
  const occasionSlug = page.occasion?.slug ?? null
  return new ImageResponse(
    <PublicListOgImage
      title={page.list.title}
      kicker={translateListKicker(
        { isInspiration: page.list.isInspiration, occasion: page.occasion },
        t,
      )}
      appName={t('common.app_name')}
      paper={getOccasionPaper(occasionSlug)}
    />,
    size,
  )
}
