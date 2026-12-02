import Markdown from 'react-markdown'
import type { Components } from 'react-markdown'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { INLINE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { readLegalMarkdown } from '@/features/legal/legal-content'
import type { LegalPage } from '@/features/legal/legal-pages'
import { getRequestLocale, getServerTranslate } from '@/lib/i18n/server-translate'

const ALLOWED_ELEMENTS = ['p', 'h2', 'ul', 'li', 'strong', 'em', 'a', 'code', 'blockquote']

interface LegalDocumentProps {
  page: LegalPage
}

export async function LegalDocument({ page }: LegalDocumentProps): Promise<React.JSX.Element> {
  const [locale, t] = await Promise.all([getRequestLocale(), getServerTranslate()])
  const markdown = await readLegalMarkdown(locale, page)
  return (
    <div className="flex flex-col gap-1.5 text-[15px] leading-[23px] text-ink/85">
      <Markdown
        allowedElements={ALLOWED_ELEMENTS}
        unwrapDisallowed
        skipHtml
        components={buildLegalComponents(t('legal.in_short'))}
      >
        {markdown}
      </Markdown>
    </div>
  )
}

function buildLegalComponents(inShortLabel: string): Components {
  return {
    blockquote: ({ children }): React.JSX.Element => (
      <Callout
        tone={CalloutTones.SUMMARY}
        title={null}
        kicker={inShortLabel}
        icon={null}
        action={null}
        onDismiss={null}
      >
        {children}
      </Callout>
    ),
    h2: ({ children }): React.JSX.Element => (
      <h3 className="mt-3 font-sans text-base font-extrabold tracking-normal text-ink">
        {children}
      </h3>
    ),
    ul: ({ children }): React.JSX.Element => (
      <ul className="flex list-disc flex-col gap-1.5 pl-5">{children}</ul>
    ),
    code: ({ children }): React.JSX.Element => (
      <code className="rounded-sm bg-sunken px-1 font-mono text-[13px] text-ink">{children}</code>
    ),
    a: ({ href, children }): React.JSX.Element => (
      <a href={href} className={INLINE_AUTH_LINK_CLASS_NAME}>
        {children}
      </a>
    ),
  }
}
