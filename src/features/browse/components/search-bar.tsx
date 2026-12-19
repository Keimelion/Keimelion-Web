'use client'

import { useEffect, useState } from 'react'
import { SearchIcon } from '@/components/icons'
import { IconInput } from '@/components/shared/icon-input'
import { parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import { useOpenAddLink } from '@/features/browse/hooks/use-open-add-link'
import { useTranslate } from '@/lib/i18n/use-translate'

export const BROWSE_SEARCH_INPUT_ID = 'browse-search'

const SEARCH_DELAY_MS = 300

interface SearchBarProps {
  query: string
  onQueryChange: (query: string) => void
}

export function SearchBar({ query, onQueryChange }: SearchBarProps): React.JSX.Element {
  const t = useTranslate()
  const [value, setValue] = useState(query)
  const [shownQuery, setShownQuery] = useState(query)
  const [searchedQuery, setSearchedQuery] = useState(query)
  const openAddLink = useOpenAddLink()
  const typedQuery = value.trim()
  if (query !== shownQuery) {
    setShownQuery(query)
    if (query !== searchedQuery) {
      setSearchedQuery(query)
      setValue(query)
    }
  }
  useEffect(() => {
    if (typedQuery === searchedQuery || parseProductUrl(typedQuery) !== null) return
    const timer = setTimeout(() => {
      setSearchedQuery(typedQuery)
      onQueryChange(typedQuery)
    }, SEARCH_DELAY_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [typedQuery, searchedQuery, onQueryChange])
  return (
    <form
      role="search"
      className="relative min-w-0"
      onSubmit={(event) => {
        event.preventDefault()
        const sourceUrl = parseProductUrl(value)
        if (sourceUrl === null) {
          setSearchedQuery(typedQuery)
          onQueryChange(typedQuery)
          return
        }
        openAddLink(sourceUrl)
      }}
    >
      <IconInput
        id={BROWSE_SEARCH_INPUT_ID}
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
        className="h-[46px] rounded-pill lg:h-[58px] lg:text-[17px]"
      />
    </form>
  )
}
