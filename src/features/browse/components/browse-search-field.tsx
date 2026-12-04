'use client'

import { useEffect, useId, useState } from 'react'
import { MAX_ITEM_SEARCH_QUERY_LENGTH } from '@keimelion/sdk/schemas'
import { SearchIcon } from '@/components/icons'
import { IconInput } from '@/components/shared/icon-input'
import { useTranslate } from '@/lib/i18n/use-translate'

export const SEARCH_DEBOUNCE_MS = 300

interface BrowseSearchFieldProps {
  query: string
  onQueryChange: (query: string) => void
}

export function BrowseSearchField({
  query,
  onQueryChange,
}: BrowseSearchFieldProps): React.JSX.Element {
  const t = useTranslate()
  const inputId = useId()
  const [draft, setDraft] = useState(query)
  const [appliedQuery, setAppliedQuery] = useState(query)

  if (query !== appliedQuery) {
    setAppliedQuery(query)
    if (draft.trim() !== query) setDraft(query)
  }

  useEffect(() => {
    const nextQuery = draft.trim()
    if (nextQuery === query) return
    const timer = setTimeout(() => {
      onQueryChange(nextQuery)
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [draft, query, onQueryChange])

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onQueryChange(draft.trim())
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        {t('browse.filters.search_label')}
      </label>
      <IconInput
        id={inputId}
        icon={SearchIcon}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={MAX_ITEM_SEARCH_QUERY_LENGTH}
        placeholder={t('browse.filters.search_placeholder')}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value)
        }}
      />
    </form>
  )
}
