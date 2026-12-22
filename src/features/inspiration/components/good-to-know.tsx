import type { FrequentQuestion } from '@/features/inspiration/frequent-questions'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const TITLE_ID = 'inspiration-good-to-know'

interface GoodToKnowProps {
  questions: readonly FrequentQuestion[]
}

export async function GoodToKnow({ questions }: GoodToKnowProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section aria-labelledby={TITLE_ID} className="flex min-w-0 flex-col gap-3">
      <h2 id={TITLE_ID} className="text-[22px] leading-7 lg:text-[28px] lg:leading-8">
        {t('inspiration.faq.title')}
      </h2>
      <ul className="grid gap-3 lg:grid-cols-3 lg:gap-3.5">
        {questions.map(({ question, answer }) => (
          <li key={question} className="flex flex-col gap-1.5 rounded-card bg-raised p-[18px]">
            <h3 className="font-sans text-base leading-6 font-bold tracking-normal">{question}</h3>
            <p className="text-[15px] leading-[22px] text-muted-foreground">{answer}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
