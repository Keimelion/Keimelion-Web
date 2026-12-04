const PNG_SIZE_PX = 1200
const PNG_MIME_TYPE = 'image/png'
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'
const SVG_DATA_URL_PREFIX = 'data:image/svg+xml;charset=utf-8,'
const PAINTED_PROPERTIES = ['fill', 'stroke'] as const

class QrPngError extends Error {}

export async function downloadQrPng(qrCode: SVGSVGElement, fileName: string): Promise<void> {
  const image = new Image(PNG_SIZE_PX, PNG_SIZE_PX)
  image.src = `${SVG_DATA_URL_PREFIX}${encodeURIComponent(serializeWithPaintedColours(qrCode))}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = PNG_SIZE_PX
  canvas.height = PNG_SIZE_PX
  const context = canvas.getContext('2d')
  if (context === null) throw new QrPngError('Canvas 2D context unavailable')
  context.drawImage(image, 0, 0, PNG_SIZE_PX, PNG_SIZE_PX)
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, PNG_MIME_TYPE)
  })
  if (blob === null) throw new QrPngError('Canvas export failed')
  saveBlob(blob, fileName)
}

function serializeWithPaintedColours(qrCode: SVGSVGElement): string {
  const copy = qrCode.cloneNode(true) as SVGSVGElement
  const originals = [qrCode, ...qrCode.querySelectorAll('*')]
  const copies = [copy, ...copy.querySelectorAll('*')]
  originals.forEach((original, position) => {
    const target = copies[position]
    if (target === undefined) return
    const style = getComputedStyle(original)
    PAINTED_PROPERTIES.forEach((property) => {
      target.setAttribute(property, style.getPropertyValue(property))
    })
    target.removeAttribute('class')
  })
  copy.setAttribute('xmlns', SVG_NAMESPACE)
  copy.setAttribute('width', String(PNG_SIZE_PX))
  copy.setAttribute('height', String(PNG_SIZE_PX))
  return new XMLSerializer().serializeToString(copy)
}

function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
