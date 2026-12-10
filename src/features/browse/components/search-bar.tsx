'use client'

import { useState } from 'react'
import { SearchIcon } from '@/components/icons'
import { IconInput } from '@/components/shared/icon-input'
import { Button } from '@/components/ui/button'
import { parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import { useOpenAddLink } from '@/features/browse/hooks/use-open-add-link'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SearchBarProps {
  query: string
  onQueryChange: (query: string) => void
}

export function SearchBar({ query, onQueryChange }: SearchBarProps): React.JSX.Element {
  const t = useTranslate()
  const [value, setValue] = useState(query)
  const openAddLink = useOpenAddLink()
  return (
    <form
      role="search"
      className="relative min-w-0"
      onSubmit={(event) => {
        event.preventDefault()
        const sourceUrl = parseProductUrl(value)
        if (sourceUrl === null) {
          onQueryChange(value)
          return
        }
        openAddLink(sourceUrl)
      }}
    >
      <IconInput
        icon={SearchIcon}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={t('browse.search.label')}
        placeholder={t('browse.search.placeholder')}
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
        }}
        className="h-13 rounded-pill pr-32"
      />
      <Button type="submit" size="sm" className="absolute top-1/2 right-1.5 h-10 -translate-y-1/2">
        {t('browse.search.submit')}
      </Button>
    </form>
  )
}
