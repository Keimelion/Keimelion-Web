import { AppLink } from '@/components/shared/app-link'
import { BowIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function Goodbye(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="mx-auto flex w-full max-w-form flex-col items-center gap-3 py-14 text-center lg:py-24">
      <span className="mb-2 flex size-28 items-center justify-center rounded-pill bg-paper-rose text-brand">
        <BowIcon className="size-14" />
      </span>
      <p className="font-hand text-[22px] leading-[26px] font-semibold text-hand">
        {t('privacy.goodbye.kicker')}
      </p>
      <h1 className="text-[34px] leading-[38px]">{t('privacy.goodbye.title')}</h1>
      <p className="text-body text-muted-foreground">{t('privacy.goodbye.description')}</p>
      <Button asChild className="mt-3">
        <AppLink href={AppPaths.HOME}>{t('privacy.goodbye.home')}</AppLink>
      </Button>
    </section>
  )
}
