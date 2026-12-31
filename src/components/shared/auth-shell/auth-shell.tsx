'use client'

import { AppLink } from '@/components/shared/app-link'
import { ChevronLeftIcon } from '@/components/icons'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { AuthBackdropFill } from './auth-backdrop'
import type { AuthBackdrop } from './auth-backdrop'

const DESKTOP_PANEL_CLASS_NAME =
  'lg:col-start-1 lg:row-span-full lg:h-[696px] lg:self-center lg:overflow-hidden lg:rounded-[24px]'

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
  status?: React.ReactNode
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
  status = null,
  className,
  children,
}: AuthShellProps): React.JSX.Element {
  const isReplacedByStatus = status !== null
  return (
    <div
      data-auth-shell=""
      className={cn('relative flex min-h-dvh flex-col lg:min-h-0 lg:flex-1', className)}
    >
      <AuthShellHeader backHref={backHref} />
      <div className="flex flex-1 flex-col lg:mx-auto lg:grid lg:w-full lg:max-w-[1288px] lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-[22px] lg:px-5 lg:py-10 min-[74rem]:grid-cols-[minmax(0,1fr)_460px] min-[74rem]:gap-x-7">
        <div className="relative isolate shrink-0 pt-[94px] pb-[42px] lg:contents">
          <AuthShellBackdrops backdrop={backdrop} desktopPanel={desktopPanel} />
          <AuthShellArt art={art} desktopPanel={desktopPanel} />
          <div
            aria-hidden="true"
            className="hidden rounded-[26px] bg-raised shadow-card lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:block"
          />
          {isReplacedByStatus ? null : <AuthShellHeading kicker={kicker} title={title} />}
        </div>
        <main className="relative z-10 -mt-[22px] flex-1 rounded-t-[26px] bg-surface px-5 pt-6 pb-[30px] lg:col-start-2 lg:row-start-3 lg:mt-0 lg:rounded-none lg:bg-transparent lg:px-[30px] lg:pt-5 lg:pb-[26px]">
          {status}
          <div
            hidden={isReplacedByStatus}
            className="mx-auto flex w-full min-w-0 flex-col gap-4.5 md:max-w-tablet lg:max-w-none"
          >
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
          'absolute inset-0 -z-10 lg:static lg:z-auto',
          DESKTOP_PANEL_CLASS_NAME,
          desktopPanel !== null && 'lg:hidden',
        )}
      />
      {desktopPanel === null ? null : (
        <AuthBackdropFill
          backdrop={desktopPanel.backdrop}
          className={cn('hidden lg:block', DESKTOP_PANEL_CLASS_NAME)}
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
      className={cn(
        'pointer-events-none mb-6 flex h-[110px] items-center justify-center lg:mb-0 lg:min-w-0',
        DESKTOP_PANEL_CLASS_NAME,
      )}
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
    <hgroup className="mx-auto flex w-full flex-col px-5 md:max-w-tablet md:px-0 lg:z-10 lg:col-start-2 lg:row-start-2 lg:max-w-none lg:px-[30px] lg:pt-[30px]">
      <p className="font-hand text-[27px] leading-7 font-bold text-hand-on-paper lg:text-[28px] lg:leading-[30px] lg:text-hand">
        {kicker}
      </p>
      <h1 className="text-display-m tracking-[-0.04em] wrap-anywhere lg:text-4xl">{title}</h1>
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
      <div className="mx-auto flex h-[58px] w-full items-center justify-between gap-2 px-2.5 md:max-w-tablet lg:h-top-nav lg:max-w-desktop lg:px-12">
        {backHref === null ? (
          <span aria-hidden="true" className="size-11 lg:hidden" />
        ) : (
          <AppLink
            href={backHref}
            className="inline-flex size-11 items-center justify-center rounded-pill text-ink transition-press outline-none hover:bg-raised/40 focus-ring lg:hidden"
          >
            <ChevronLeftIcon />
            <span className="sr-only">{t('common.nav.back')}</span>
          </AppLink>
        )}
        <AppLink
          href={AppPaths.HOME}
          className="touch-target inline-flex items-center rounded-pill text-[22px]"
        >
          <BowLogo tone={BowLogoTones.INK} hasWordmark className="lg:hidden" />
          <BowLogo tone={BowLogoTones.BRAND} hasWordmark className="hidden lg:inline-flex" />
          <span className="sr-only">{t('common.nav.home_link')}</span>
        </AppLink>
        <span aria-hidden="true" className="size-11 lg:hidden" />
        <AppLink
          href={AppPaths.HOME}
          className="group hidden min-h-11 items-center gap-2 rounded-pill px-1 font-bold text-muted-foreground transition-press outline-none hover:text-ink focus-ring lg:inline-flex"
        >
          <ChevronLeftIcon className="size-4 transition-transform duration-250 group-hover:-translate-x-[3px]" />
          {t('common.nav.home')}
        </AppLink>
      </div>
    </header>
  )
}
