import type { MetadataRoute } from 'next'
import { AppPaths, buildExamplePath } from '@/lib/app-paths'

const ALL_USER_AGENTS = '*'
const AUTH_PATH_PREFIX = '/auth'
const INVITES_PATH_PREFIX = '/invites'
const DEV_PATH_PREFIX = '/dev'
const SITEMAP_PATH = '/sitemap.xml'

const PRIVATE_PATH_PREFIXES: readonly string[] = [
  AppPaths.LISTS,
  AppPaths.PROFILE,
  AUTH_PATH_PREFIX,
  INVITES_PATH_PREFIX,
  DEV_PATH_PREFIX,
]

const INDEXABLE_STATIC_PATHS: readonly string[] = [
  AppPaths.HOME,
  AppPaths.BROWSE,
  AppPaths.EXTENSION,
  AppPaths.LEGAL,
]

export function buildRobots(origin: string): MetadataRoute.Robots {
  const rules: MetadataRoute.Robots['rules'] = {
    userAgent: ALL_USER_AGENTS,
    allow: AppPaths.HOME,
    disallow: [...PRIVATE_PATH_PREFIXES],
  }
  if (origin === '') return { rules }
  return { rules, sitemap: `${origin}${SITEMAP_PATH}`, host: origin }
}

export function buildSitemap(
  origin: string,
  exampleSlugs: readonly string[],
): MetadataRoute.Sitemap {
  if (origin === '') return []
  const paths = [...INDEXABLE_STATIC_PATHS, ...exampleSlugs.map(buildExamplePath)]
  return paths.map((path) => ({ url: `${origin}${path}` }))
}
