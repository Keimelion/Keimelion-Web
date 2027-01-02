'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { EditIcon } from '@/components/icons'
import { cn } from '@/lib/utils'

const ENTER_KEY = 'Enter'
const ESCAPE_KEY = 'Escape'

interface InlineEditOutcome {
  nextValue: string | null
  isFromKeyboard: boolean
}

interface InlineEditProps {
  value: string
  label: string
  placeholder: string
  isMultiline: boolean
  validate: (value: string) => string | null
  onSave: (value: string) => void
  className?: string | undefined
}

export function InlineEdit({
  value,
  label,
  placeholder,
  isMultiline,
  validate,
  onSave,
  className,
}: InlineEditProps): React.JSX.Element {
  const [draft, setDraft] = useState<string | null>(null)
  const hintId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [shouldRefocus, setShouldRefocus] = useState(false)
  useEffect(() => {
    if (!shouldRefocus) return
    buttonRef.current?.focus()
    setShouldRefocus(false)
  }, [shouldRefocus])
  if (draft === null) {
    return (
      <button
        ref={buttonRef}
        type="button"
        aria-describedby={hintId}
        onClick={() => {
          setDraft(value)
        }}
        className={cn(
          'group touch-target -mx-1.5 flex w-[calc(100%+0.75rem)] cursor-text items-start gap-2 rounded-xl px-1.5 text-left transition-press outline-none hover:bg-ink/5 focus-ring',
          className,
        )}
      >
        <span className={cn('min-w-0 flex-1 wrap-anywhere', isMultiline && 'whitespace-pre-line')}>
          {value === '' ? placeholder : value}
        </span>
        <span id={hintId} hidden>
          {label}
        </span>
        <EditIcon
          aria-hidden="true"
          className="mt-[0.2em] size-[0.7em] max-h-5 max-w-5 shrink-0 opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60"
        />
      </button>
    )
  }
  return (
    <InlineEditField
      draft={draft}
      label={label}
      placeholder={placeholder}
      isMultiline={isMultiline}
      validate={validate}
      className={className}
      onDraftChange={setDraft}
      onDone={({ nextValue, isFromKeyboard }) => {
        setDraft(null)
        setShouldRefocus(isFromKeyboard)
        if (nextValue !== null && nextValue !== value) onSave(nextValue)
      }}
    />
  )
}

interface InlineEditFieldProps {
  draft: string
  label: string
  placeholder: string
  isMultiline: boolean
  validate: (value: string) => string | null
  className: string | undefined
  onDraftChange: (draft: string) => void
  onDone: (outcome: InlineEditOutcome) => void
}

function InlineEditField({
  draft,
  label,
  placeholder,
  isMultiline,
  validate,
  className,
  onDraftChange,
  onDone,
}: InlineEditFieldProps): React.JSX.Element {
  const errorId = useId()
  const [error, setError] = useState<string | null>(null)
  const commit = (isFromKeyboard: boolean): void => {
    const nextValue = draft.trim()
    const validationError = validate(nextValue)
    setError(validationError)
    if (validationError === null) onDone({ nextValue, isFromKeyboard })
  }
  const fieldProps = {
    autoFocus: true,
    value: draft,
    placeholder,
    'aria-label': label,
    'aria-invalid': error !== null,
    'aria-describedby': error === null ? undefined : errorId,
    className: cn(
      '-mx-1.5 w-[calc(100%+0.75rem)] min-w-0 rounded-xl bg-raised px-1.5 text-ink shadow-[inset_0_0_0_2px_var(--ink)] outline-none placeholder:text-muted-foreground aria-invalid:shadow-[inset_0_0_0_2px_var(--danger)]',
      className,
    ),
    onBlur: () => {
      commit(false)
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (event.key === ESCAPE_KEY) {
        event.preventDefault()
        event.stopPropagation()
        onDone({ nextValue: null, isFromKeyboard: true })
        return
      }
      if (event.key !== ENTER_KEY || (isMultiline && !(event.metaKey || event.ctrlKey))) return
      event.preventDefault()
      commit(true)
    },
  }
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {isMultiline ? (
        <textarea
          rows={3}
          {...fieldProps}
          onChange={(event) => {
            onDraftChange(event.target.value)
          }}
          className={cn(
            fieldProps.className,
            'field-sizing-content min-h-[calc(3lh+0.5rem)] resize-none py-1',
          )}
        />
      ) : (
        <input
          type="text"
          {...fieldProps}
          onChange={(event) => {
            onDraftChange(event.target.value)
          }}
        />
      )}
      {error === null ? null : (
        <p id={errorId} role="alert" className="text-small font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
