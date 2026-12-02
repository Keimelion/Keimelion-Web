import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import type { LegalPage } from '@/features/legal/legal-pages'
import type { Locale } from '@/lib/i18n/locale'

const LEGAL_CONTENT_DIRECTORY = path.join(process.cwd(), 'src', 'content', 'legal')
const MARKDOWN_EXTENSION = '.md'

export const readLegalMarkdown = cache(async (locale: Locale, page: LegalPage): Promise<string> =>
  readFile(path.join(LEGAL_CONTENT_DIRECTORY, locale, `${page}${MARKDOWN_EXTENSION}`), 'utf8'),
)
