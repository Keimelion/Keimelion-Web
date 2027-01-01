'use client'

import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { PasswordInput } from '@/components/shared/password-input'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AUTH_FIELD_CLASS_NAMES } from '@/features/auth/components/auth-field-styles'

interface AuthFieldProps<TValues extends FieldValues, TOutput> {
  control: Control<TValues, unknown, TOutput>
  name: FieldPath<TValues>
  label: string
  description: React.ReactNode
  inputProps: Omit<React.ComponentProps<'input'>, 'type'>
}

interface AuthTextFieldProps<TValues extends FieldValues, TOutput> extends AuthFieldProps<
  TValues,
  TOutput
> {
  type: 'email' | 'text'
  isOptional?: boolean
}

export function AuthTextField<TValues extends FieldValues, TOutput = TValues>({
  control,
  name,
  label,
  description,
  type,
  isOptional = false,
  inputProps,
}: AuthTextFieldProps<TValues, TOutput>): React.JSX.Element {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel required={!isOptional} className={AUTH_FIELD_CLASS_NAMES.label}>
            {label}
          </FormLabel>
          <FormControl>
            <Input
              type={type}
              className={AUTH_FIELD_CLASS_NAMES.control}
              {...inputProps}
              {...field}
            />
          </FormControl>
          <FieldHelp description={description} />
        </FormItem>
      )}
    />
  )
}

export function AuthPasswordField<TValues extends FieldValues, TOutput = TValues>({
  control,
  name,
  label,
  description,
  inputProps,
}: AuthFieldProps<TValues, TOutput>): React.JSX.Element {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={AUTH_FIELD_CLASS_NAMES.item}>
          <FormLabel required className={AUTH_FIELD_CLASS_NAMES.label}>
            {label}
          </FormLabel>
          <FormControl>
            <PasswordInput className={AUTH_FIELD_CLASS_NAMES.control} {...inputProps} {...field} />
          </FormControl>
          <FieldHelp description={description} />
        </FormItem>
      )}
    />
  )
}

interface FieldHelpProps {
  description: React.ReactNode
}

function FieldHelp({ description }: FieldHelpProps): React.JSX.Element {
  return (
    <>
      {description === null ? null : (
        <FormDescription className={AUTH_FIELD_CLASS_NAMES.description}>
          {description}
        </FormDescription>
      )}
      <FormMessage className={AUTH_FIELD_CLASS_NAMES.message} />
    </>
  )
}
