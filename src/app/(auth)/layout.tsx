import { SiteFooter } from '@/components/shared/site-footer'

export default function AuthLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="flex min-h-dvh flex-col">
      {children}
      <SiteFooter className="hidden lg:block" />
    </div>
  )
}
