const EXTENSION_STORE_BASE_URL = 'https://chromewebstore.google.com/detail/'

// null while no extension id is configured: there is no store listing to send people to.
export function getExtensionStoreUrl(): string | null {
  const extensionId = process.env.NEXT_PUBLIC_EXTENSION_ID ?? ''
  if (extensionId === '') return null
  return `${EXTENSION_STORE_BASE_URL}${encodeURIComponent(extensionId)}`
}
