'use client'

import { AppLink } from '@/components/shared/app-link'
import { ChevronLeftIcon } from '@/components/icons'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { AuthBackdropFill } from './auth-backdrop'
import type { AuthBackdrop } from './auth-backdrop'

export interface AuthDesktopPanel {
  backdrop: AuthBackdrop
  art: React.ReactNode
}

interface AuthShellProps {
  backdrop: AuthBackdrop
  art: React.ReactNode
  desktopPanel: AuthDesktopPanel | null
  kicker: string
  title: string
  backHref: string | null
  className?: string | undefined
  children: React.ReactNode
}

export function AuthShell({
  backdrop,
  art,
  desktopPanel,
  kicker,
  title,
  backHref,
  className,
  children,
}: AuthShellProps): React.JSX.Element {
  return (
    <div className={cn('relative flex min-h-dvh flex-col lg:min-h-0 lg:flex-1', className)}>
      <AuthShellHeader backHref={backHref} />
      <div className="flex flex-1 flex-col lg:mx-auto lg:grid lg:w-full lg:max-w-desktop lg:grid-cols-[minmax(0,1fr)_460px] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-7 lg:px-12 lg:py-10 xl:px-24">
        <div className="relative isolate h-[340px] shrink-0 overflow-hidden lg:contents">
          <AuthShellBackdrops backdrop={backdrop} desktopPanel={desktopPanel} />
          <AuthShellArt art={art} desktopPanel={desktopPanel} />
          <div
            aria-hidden="true"
            className="hidden rounded-card bg-raised shadow-card lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:block"
          />
          <AuthShellHeading kicker={kicker} title={title} />
        </div>
        <main className="relative z-10 -mt-[22px] flex-1 rounded-t-sheet bg-surface px-[22px] pt-[22px] pb-12 lg:col-start-2 lg:row-start-3 lg:mt-0 lg:rounded-none lg:bg-transparent lg:px-[30px] lg:pt-0 lg:pb-[30px]">
          <div className="mx-auto flex w-full min-w-0 flex-col gap-4 md:max-w-tablet lg:max-w-none">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

interface AuthShellPanelProps {
  desktopPanel: AuthDesktopPanel | null
}

interface AuthShellBackdropsProps extends AuthShellPanelProps {
  backdrop: AuthBackdrop
}

function AuthShellBackdrops({
  backdrop,
  desktopPanel,
}: AuthShellBackdropsProps): React.JSX.Element {
  return (
    <>
      <AuthBackdropFill
        backdrop={backdrop}
        className={cn(
          'absolute inset-0 -z-10 lg:static lg:z-auto lg:col-start-1 lg:row-span-full lg:min-h-[640px] lg:overflow-hidden lg:rounded-card',
          desktopPanel !== null && 'lg:hidden',
        )}
      />
      {desktopPanel === null ? null : (
        <AuthBackdropFill
          backdrop={desktopPanel.backdrop}
          className="hidden lg:col-start-1 lg:row-span-full lg:block lg:min-h-[640px] lg:overflow-hidden lg:rounded-card"
        />
      )}
    </>
  )
}

interface AuthShellArtProps extends AuthShellPanelProps {
  art: React.ReactNode
}

function AuthShellArt({ art, desktopPanel }: AuthShellArtProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-[100px] flex h-[132px] items-center justify-center lg:static lg:col-start-1 lg:row-span-full lg:h-auto lg:min-w-0 lg:overflow-hidden lg:rounded-card"
    >
      {desktopPanel === null ? (
        <div className="lg:scale-[1.6]">{art}</div>
      ) : (
        <>
          <div className="lg:hidden">{art}</div>
          <div className="hidden size-full items-center justify-center lg:flex">
            {desktopPanel.art}
          </div>
        </>
      )}
    </div>
  )
}

interface AuthShellHeadingProps {
  kicker: string
  title: string
}

function AuthShellHeading({ kicker, title }: AuthShellHeadingProps): React.JSX.Element {
  return (
    <hgroup className="absolute inset-x-0 bottom-9 mx-auto flex w-full flex-col px-[22px] md:max-w-tablet lg:static lg:z-10 lg:col-start-2 lg:row-start-2 lg:max-w-none lg:px-[30px] lg:pt-[30px] lg:pb-4">
      <p className="font-hand text-[26px] leading-[26px] font-semibold text-hand-on-paper lg:text-hand">
        {kicker}
      </p>
      <h1 className="text-display-m wrap-anywhere lg:text-4xl">{title}</h1>
    </hgroup>
  )
}

interface AuthShellHeaderProps {
  backHref: string | null
}

function AuthShellHeader({ backHref }: AuthShellHeaderProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <header className="absolute inset-x-0 top-0 z-20 lg:static lg:border-b lg:border-rule">
      <div className="mx-auto flex h-13 w-full items-center justify-between gap-2 px-4 md:max-w-tablet lg:h-top-nav lg:max-w-desktop lg:px-12">
        {backHref === null ? (
          <span aria-hidden="true" className="size-9 lg:hidden" />
        ) : (
          <AppLink
            href={backHref}
            className="touch-target inline-flex size-9 items-center justify-center rounded-pill text-ink transition-press outline-none hover:bg-raised/40 focus-ring lg:hidden"
          >
            <ChevronLeftIcon className="size-[22px]" />
            <span className="sr-only">{t('common.nav.back')}</span>
          </AppLink>
        )}
        <AppLink href={AppPaths.HOME} className="touch-target rounded-pill text-xl lg:text-[22px]">
          <BowLogo tone={BowLogoTones.INK} hasWordmark className="lg:hidden" />
          <BowLogo tone={BowLogoTones.BRAND} hasWordmark className="hidden lg:inline-flex" />
          <span className="sr-only">{t('common.nav.home_link')}</span>
        </AppLink>
        <span aria-hidden="true" className="size-9 lg:hidden" />
        <AppLink
          href={AppPaths.HOME}
          className="hidden items-center gap-1 rounded-pill px-1 py-1.5 text-[15px] font-semibold text-muted-foreground transition-press outline-none hover:text-ink focus-ring lg:inline-flex"
        >
          <ChevronLeftIcon className="size-4" />
          {t('common.nav.home')}
        </AppLink>
      </div>
    </header>
  )
}
