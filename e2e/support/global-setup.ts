import { startServerApiMock } from './server-api-mock'

export default async function globalSetup(): Promise<() => Promise<void>> {
  const server = await startServerApiMock()
  return () =>
    new Promise((resolve) => {
      server.close(() => {
        resolve()
      })
    })
}
