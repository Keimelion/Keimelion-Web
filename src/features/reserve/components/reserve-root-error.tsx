interface ReserveRootErrorProps {
  message: React.ReactNode
}

export function ReserveRootError({ message }: ReserveRootErrorProps): React.JSX.Element | null {
  if (message === null) return null
  return (
    <p role="alert" className="text-small font-medium text-danger">
      {message}
    </p>
  )
}
