interface PickerErrorProps {
  message: string | null
}

export function PickerError({ message }: PickerErrorProps): React.JSX.Element | null {
  if (message === null) return null
  return (
    <p role="alert" className="text-small font-medium text-danger">
      {message}
    </p>
  )
}
