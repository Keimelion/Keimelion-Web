interface FormRootErrorProps {
  message: string | undefined
}

export function FormRootError({ message }: FormRootErrorProps): React.JSX.Element | null {
  if (message === undefined) return null
  return (
    <p role="alert" className="text-small font-medium text-danger">
      {message}
    </p>
  )
}
