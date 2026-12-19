interface DangerZoneButtonProps {
  label: string
  hint: string
  onClick: () => void
}

export function DangerZoneButton({
  label,
  hint,
  onClick,
}: DangerZoneButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer flex-col gap-0.5 rounded-field border-[1.5px] border-danger/40 p-3.5 text-left transition-press outline-none hover:bg-sunken focus-ring lg:w-fit lg:border-0 lg:px-2 lg:py-1"
    >
      <span className="text-[15px] font-bold text-danger">{label}</span>
      <span className="text-[13px] leading-[18px] text-muted-foreground lg:sr-only">{hint}</span>
    </button>
  )
}
