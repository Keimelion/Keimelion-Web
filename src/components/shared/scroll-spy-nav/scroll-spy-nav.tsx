'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { LineIconProps } from '@/components/icons'
import { useShouldReduceMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

export interface ScrollSpySection {
  id: string
  label: string
  icon: React.ComponentType<LineIconProps> | null
}

interface ScrollSpyNavProps {
  label: string
  sections: readonly ScrollSpySection[]
  initialSectionId: string | null
  trailing: React.ReactNode
}

const ACTIVE_BAND_ROOT_MARGIN = '0px 0px -60% 0px'
const READING_LINE_RATIO = 0.4
const MANUAL_SCROLL_EVENTS = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
const SECTION_ID_SEPARATOR = ' '
const HASH_PREFIX = '#'

export function ScrollSpyNav({
  label,
  sections,
  initialSectionId,
  trailing,
}: ScrollSpyNavProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const [activeId, setActiveId] = useState(sections[0]?.id ?? null)
  const sectionIds = sections.map((section) => section.id).join(SECTION_ID_SEPARATOR)
  const { pinSection, followReading } = usePinnedSection(setActiveId)
  useActiveSection(sectionIds, followReading)
  useArrivalSection(sectionIds, initialSectionId, pinSection)

  const goToSection = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string): void => {
    const target = document.getElementById(sectionId)
    if (target === null) return
    event.preventDefault()
    target.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' })
    window.history.replaceState(null, '', `${HASH_PREFIX}${sectionId}`)
    pinSection(sectionId)
  }

  return (
    <nav aria-label={label} className="hidden lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-3.5">
      <ul className="flex flex-col gap-1">
        {sections.map(({ id, label: sectionLabel, icon: Icon }) => (
          <li key={id}>
            <a
              href={`${HASH_PREFIX}${id}`}
              aria-current={id === activeId ? 'location' : undefined}
              onClick={(event) => {
                goToSection(event, id)
              }}
              className={cn(
                'flex min-h-11 items-center gap-2.5 rounded-[14px] px-3.5 text-[15px] font-bold text-muted-foreground transition-press outline-none hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&_svg]:size-[18px] [&_svg]:shrink-0',
                'aria-[current=location]:bg-raised aria-[current=location]:text-ink aria-[current=location]:shadow-[inset_3px_0_0_var(--brand)]',
              )}
            >
              {Icon === null ? null : <Icon />}
              {sectionLabel}
            </a>
          </li>
        ))}
      </ul>
      {trailing}
    </nav>
  )
}

interface PinnedSection {
  pinSection: (sectionId: string) => void
  followReading: (sectionId: string) => void
}

function usePinnedSection(setActiveId: (sectionId: string) => void): PinnedSection {
  const pinnedIdRef = useRef<string | null>(null)
  useEffect(() => {
    const unpin = (): void => {
      pinnedIdRef.current = null
    }
    MANUAL_SCROLL_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, unpin, { passive: true })
    })
    return () => {
      MANUAL_SCROLL_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, unpin)
      })
    }
  }, [])
  const pinSection = useCallback(
    (sectionId: string): void => {
      pinnedIdRef.current = sectionId
      setActiveId(sectionId)
    },
    [setActiveId],
  )
  const followReading = useCallback(
    (sectionId: string): void => {
      if (pinnedIdRef.current === null) setActiveId(sectionId)
    },
    [setActiveId],
  )
  return { pinSection, followReading }
}

function useActiveSection(sectionIds: string, onReading: (sectionId: string) => void): void {
  useEffect(() => {
    const targets = findSectionTargets(sectionIds)
    const observer = new IntersectionObserver(
      () => {
        const readingSection = findReadingSection(targets)
        if (readingSection !== null) onReading(readingSection.id)
      },
      { rootMargin: ACTIVE_BAND_ROOT_MARGIN },
    )
    targets.forEach((target) => {
      observer.observe(target)
    })
    return () => {
      observer.disconnect()
    }
  }, [sectionIds, onReading])
}

function useArrivalSection(
  sectionIds: string,
  initialSectionId: string | null,
  pinSection: (sectionId: string) => void,
): void {
  useEffect(() => {
    const arrivalId = readLinkedSectionId() ?? initialSectionId
    if (arrivalId === null) return
    const target = findSectionTargets(sectionIds).find((candidate) => candidate.id === arrivalId)
    if (target === undefined) return
    target.scrollIntoView({ block: 'start' })
    pinSection(target.id)
  }, [sectionIds, initialSectionId, pinSection])
}

function readLinkedSectionId(): string | null {
  const fragment = window.location.hash.slice(HASH_PREFIX.length)
  if (fragment.length === 0) return null
  try {
    return decodeURIComponent(fragment)
  } catch {
    return null
  }
}

function findSectionTargets(sectionIds: string): HTMLElement[] {
  return sectionIds
    .split(SECTION_ID_SEPARATOR)
    .map((sectionId) => document.getElementById(sectionId))
    .filter((target) => target !== null)
}

function findReadingSection(targets: readonly HTMLElement[]): HTMLElement | null {
  const readingLine = window.innerHeight * READING_LINE_RATIO
  const passedSections = targets.filter(
    (target) => target.getBoundingClientRect().top <= readingLine,
  )
  return passedSections.at(-1) ?? targets[0] ?? null
}
