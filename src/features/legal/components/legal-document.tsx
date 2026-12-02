import Markdown from 'react-markdown'
import type { Components } from 'react-markdown'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { readLegalMarkdown } from '@/features/legal/legal-content'
import type { LegalPage } from '@/features/legal/legal-pages'
import { getRequestLocale, getServerTranslate } from '@/lib/i18n/server-translate'

const ALLOWED_ELEMENTS = ['p', 'h2', 'ul', 'li', 'strong', 'em', 'a', 'code', 'blockquote']
const EXTERNAL_LINK_PATTERN = /^https?:\/\//
const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener noreferrer'

interface LegalComponentLabels {
  inShort: string
  opensInNewTab: string
}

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
        components={buildLegalComponents({
          inShort: t('legal.in_short'),
          opensInNewTab: t('legal.opens_in_new_tab'),
        })}
      >
        {markdown}
      </Markdown>
    </div>
  )
}

function buildLegalComponents(labels: LegalComponentLabels): Components {
  return {
    blockquote: ({ children }): React.JSX.Element => (
      <Callout
        tone={CalloutTones.SUMMARY}
        title={null}
        kicker={labels.inShort}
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
    a: ({ href, children }): React.JSX.Element => {
      if (href === undefined || !EXTERNAL_LINK_PATTERN.test(href)) {
        return (
          <a href={href} className={INLINE_LINK_CLASS_NAME}>
            {children}
          </a>
        )
      }
      return (
        <a href={href} target={NEW_TAB_TARGET} rel={NEW_TAB_REL} className={INLINE_LINK_CLASS_NAME}>
          {children}
          <span className="sr-only"> {labels.opensInNewTab}</span>
        </a>
      )
    },
  }
}
