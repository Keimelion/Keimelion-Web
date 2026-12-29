import type { NextConfig } from 'next'
import packageJson from './package.json'

const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
]

const RETIRED_PROFILE_PATHS = ['/profile/reservations', '/profile/invitations'] as const
const MY_SPACE_PATH = '/lists'
const RETIRED_PERSONAL_INFO_PATH = '/profile/personal-info'
const PROFILE_PATH = '/profile'

const nextConfig: NextConfig = {
  output: 'standalone',
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
    NEXT_PUBLIC_GIT_SHA: process.env.GIT_SHA ?? '',
  },
  poweredByHeader: false,
  async redirects() {
    return [
      ...RETIRED_PROFILE_PATHS.map((source) => ({
        source,
        destination: MY_SPACE_PATH,
        permanent: true,
      })),
      { source: RETIRED_PERSONAL_INFO_PATH, destination: PROFILE_PATH, permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: SECURITY_HEADERS,
      },
    ]
  },
}

export default nextConfig
