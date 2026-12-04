export default function PrintLayout({
  children,
}: {
  children: React.ReactNode
}): React.JSX.Element {
  return <main className="min-h-dvh bg-surface print:min-h-0 print:bg-transparent">{children}</main>
}
