'use client'

import { useEffect } from 'react'
import { readInvitedEmailFor } from '@/lib/pending-invite'

interface EmailField {
  getFieldState: (name: 'email') => { isDirty: boolean }
  setValue: (name: 'email', value: string) => void
}

export function useInvitedEmailPrefill(form: EmailField, returnPath: string | null): void {
  useEffect(() => {
    const invitedEmail = readInvitedEmailFor(returnPath)
    if (invitedEmail === '' || form.getFieldState('email').isDirty) return
    form.setValue('email', invitedEmail)
  }, [form, returnPath])
}
