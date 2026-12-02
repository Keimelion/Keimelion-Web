const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''
const ITEM_SOURCES_PATH = '/v1/public/item-sources'
const CLICK_PATH_SEGMENT = 'click'

export function buildItemSourceClickUrl(itemSourceId: string): string {
  return `${API_BASE_URL}${ITEM_SOURCES_PATH}/${encodeURIComponent(itemSourceId)}/${CLICK_PATH_SEGMENT}`
}
