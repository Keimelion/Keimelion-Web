const NEW_TAB_TARGET = '_blank'
const NEW_TAB_REL = 'noopener noreferrer'

interface ExtensionStoreLinkProps extends React.ComponentProps<'a'> {
  storeUrl: string
}

export function ExtensionStoreLink({
  storeUrl,
  ...props
}: ExtensionStoreLinkProps): React.JSX.Element {
  return <a {...props} href={storeUrl} target={NEW_TAB_TARGET} rel={NEW_TAB_REL} />
}
