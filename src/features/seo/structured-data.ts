import type { BreadcrumbLink } from '@/features/inspiration/components/breadcrumb'
import type { FrequentQuestion } from '@/features/inspiration/frequent-questions'
import type { PublicList } from '@/features/public-list/public-list'
import { AppPaths, buildInspirationPath } from '@/lib/app-paths'
import type { Locale } from '@/lib/i18n/locale'
import { localizePath } from '@/lib/i18n/localized-path'

const SCHEMA_CONTEXT = 'https://schema.org'
const BRAND_NAME = 'Keimêlion'
const LOGO_PATH = '/icon-512.png'
const ORGANIZATION_FRAGMENT = '#organization'
const WEBSITE_FRAGMENT = '#website'

export type StructuredData = Record<string, unknown>

interface HomeStructuredDataInput {
  origin: string
  locale: Locale
  appName: string
  description: string
}

interface InspirationStructuredDataInput {
  origin: string
  locale: Locale
  breadcrumbLinks: readonly BreadcrumbLink[]
  list: Pick<PublicList, 'slug' | 'title'> & {
    items: readonly Pick<PublicList['items'][number], 'name'>[]
  }
}

export function buildHomeStructuredData({
  origin,
  locale,
  appName,
  description,
}: HomeStructuredDataInput): StructuredData {
  const organizationId = `${origin}/${ORGANIZATION_FRAGMENT}`
  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: appName,
        alternateName: BRAND_NAME,
        url: `${origin}/`,
        logo: `${origin}${LOGO_PATH}`,
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/${WEBSITE_FRAGMENT}`,
        name: appName,
        alternateName: BRAND_NAME,
        url: `${origin}${localizePath(AppPaths.HOME, locale)}`,
        description,
        inLanguage: locale,
        publisher: { '@id': organizationId },
      },
    ],
  }
}

export function buildInspirationStructuredData({
  origin,
  locale,
  breadcrumbLinks,
  list,
}: InspirationStructuredDataInput): StructuredData {
  const listUrl = `${origin}${localizePath(buildInspirationPath(list.slug), locale)}`
  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': [
      {
        '@type': 'ItemList',
        name: list.title,
        url: listUrl,
        numberOfItems: list.items.length,
        itemListElement: list.items.map(({ name }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          ...breadcrumbLinks.map(({ href, label }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: label,
            item: `${origin}${localizePath(href, locale)}`,
          })),
          {
            '@type': 'ListItem',
            position: breadcrumbLinks.length + 1,
            name: list.title,
            item: listUrl,
          },
        ],
      },
    ],
  }
}

export function buildFrequentQuestionsStructuredData(
  questions: readonly FrequentQuestion[],
): StructuredData {
  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': [
      {
        '@type': 'FAQPage',
        mainEntity: questions.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  }
}

export function serializeStructuredData(data: StructuredData): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}
