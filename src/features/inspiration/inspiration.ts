import type {
  InspirationListSummaryParsed,
  OccasionTypesListResponseParsed,
} from '@keimelion/sdk/schemas'
import { LOCALES } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

export type InspirationList = InspirationListSummaryParsed

export type InspirationCreator = InspirationList['creator']

export interface InspirationOccasion {
  slug: string
  label: string
}

export interface OccasionGroup {
  occasion: InspirationOccasion
  lists: InspirationList[]
}

interface RelatedListsInput {
  lists: readonly InspirationList[]
  slug: string
  occasionSlug: string
}

const MAX_SUGGESTED_LISTS = 4
const PARAGRAPH_BREAK = /\n+/
const MISCELLANEOUS_COPY_KEY = 'misc'

export function filterByLocale(
  lists: readonly InspirationList[],
  locale: Locale,
): InspirationList[] {
  return lists.filter(({ language }) => language === locale)
}

export function sortByNewest(lists: readonly InspirationList[]): InspirationList[] {
  return lists.toSorted((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
}

export function getOccasionSlug({ occasionType }: Pick<InspirationList, 'occasionType'>): string {
  return occasionType?.slug ?? OccasionSlugs.OTHER
}

export function filterByOccasion(
  lists: readonly InspirationList[],
  occasionSlug: string,
): InspirationList[] {
  return lists.filter((list) => getOccasionSlug(list) === occasionSlug)
}

export function groupByOccasion(
  lists: readonly InspirationList[],
  occasionTypes: OccasionTypesListResponseParsed,
): OccasionGroup[] {
  return occasionTypes
    .map((occasion) => ({ occasion, lists: filterByOccasion(lists, occasion.slug) }))
    .filter((group) => group.lists.length > 0)
}

export function pickRelatedLists({
  lists,
  slug,
  occasionSlug,
}: RelatedListsInput): InspirationList[] {
  const otherLists = lists.filter((list) => list.slug !== slug)
  return pickSuggestedLists([
    ...filterByOccasion(otherLists, occasionSlug),
    ...otherLists.filter((list) => getOccasionSlug(list) !== occasionSlug),
  ])
}

export function pickSuggestedLists(lists: readonly InspirationList[]): InspirationList[] {
  return lists.slice(0, MAX_SUGGESTED_LISTS)
}

export function splitParagraphs(description: string | null): string[] {
  return (description ?? '')
    .split(PARAGRAPH_BREAK)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '')
}

export function findLatestUpdate(
  lists: readonly Pick<InspirationList, 'updatedAt'>[],
): Date | null {
  return lists.reduce<Date | null>(
    (latest, { updatedAt }) => (latest === null || updatedAt > latest ? updatedAt : latest),
    null,
  )
}

export function findLocalesWithLists(
  lists: readonly Pick<InspirationList, 'language'>[],
): Locale[] {
  return LOCALES.filter((locale) => lists.some(({ language }) => language === locale))
}

export function toOccasionCopyValues({ slug, label }: InspirationOccasion): {
  occasion: string
  label: string
} {
  const occasion = slug === OccasionSlugs.OTHER ? MISCELLANEOUS_COPY_KEY : slug.replaceAll('-', '_')
  return { occasion, label }
}
