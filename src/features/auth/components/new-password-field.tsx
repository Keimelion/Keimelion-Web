'use client'

import { useWatch } from 'react-hook-form'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { AuthPasswordField } from '@/features/auth/components/auth-fields'
import { PasswordStrengthMeter } from '@/features/auth/components/password-strength-meter'

interface NewPasswordFieldProps<TValues extends FieldValues, TOutput> {
  control: Control<TValues, unknown, TOutput>
  name: FieldPath<TValues>
  label: string
  isDisabled: boolean
}

export function NewPasswordField<TValues extends FieldValues, TOutput = TValues>({
  control,
  name,
  label,
  isDisabled,
}: NewPasswordFieldProps<TValues, TOutput>): React.JSX.Element {
  const password: unknown = useWatch({ control, name })
  return (
    <AuthPasswordField
      control={control}
      name={name}
      label={label}
      description={
        <PasswordStrengthMeter password={typeof password === 'string' ? password : ''} />
      }
      inputProps={{ autoComplete: 'new-password', disabled: isDisabled }}
    />
  )
}
