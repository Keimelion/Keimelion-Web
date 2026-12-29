'use client'

import { useSyncExternalStore } from 'react'
import { getSeason } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'

export function useSeason(serverSeason: Season): Season {
  return useSyncExternalStore(subscribeToNothing, readVisitorSeason, () => serverSeason)
}

function subscribeToNothing(): () => void {
  return () => undefined
}

function readVisitorSeason(): Season {
  return getSeason(new Date())
}
