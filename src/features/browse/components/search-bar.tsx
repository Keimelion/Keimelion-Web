'use client'

import { useEffect, useState } from 'react'
import { SearchIcon } from '@/components/icons'
import { IconInput } from '@/components/shared/icon-input'
import { Button } from '@/components/ui/button'
import { parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import { useOpenGiftForm } from '@/features/browse/hooks/use-open-gift-form'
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
  const { openWithLink } = useOpenGiftForm()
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
      className="relative w-full min-w-0 max-w-[720px] text-left"
      onSubmit={(event) => {
        event.preventDefault()
        const sourceUrl = parseProductUrl(value)
        if (sourceUrl === null) {
          setSearchedQuery(typedQuery)
          onQueryChange(typedQuery)
          return
        }
        openWithLink(sourceUrl)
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
        className="h-14 rounded-pill shadow-float hover:shadow-float lg:h-[66px] lg:pr-36 lg:text-lg"
      />
      <Button
        type="submit"
        className="absolute top-[9px] right-[9px] h-12 min-h-0 px-6 max-lg:hidden"
      >
        {t('browse.search.submit')}
      </Button>
    </form>
  )
}
