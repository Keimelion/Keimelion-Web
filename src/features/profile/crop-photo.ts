import type { Area } from 'react-easy-crop'

const MAX_CROPPED_SIZE_PX = 800
const CROPPED_MIME_TYPE = 'image/jpeg'
const CROPPED_QUALITY = 0.9
const CROPPED_FILE_NAME = 'photo.jpg'
const TRANSPARENCY_FILL = 'white'

export async function cropPhoto(photoUrl: string, area: Area): Promise<File> {
  const image = new Image()
  image.src = photoUrl
  await image.decode()
  const size = Math.min(Math.round(area.width), MAX_CROPPED_SIZE_PX)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas is not available')
  context.fillStyle = TRANSPARENCY_FILL
  context.fillRect(0, 0, size, size)
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, size, size)
  return new File([await toBlob(canvas)], CROPPED_FILE_NAME, { type: CROPPED_MIME_TYPE })
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob === null) {
          reject(new Error('The photo could not be cropped'))
          return
        }
        resolve(blob)
      },
      CROPPED_MIME_TYPE,
      CROPPED_QUALITY,
    )
  })
}
