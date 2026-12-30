export function getGoogleClientId(): string | null {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? ''
  return clientId === '' ? null : clientId
}
