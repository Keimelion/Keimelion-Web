import { create } from 'zustand'

interface FirstVisitState {
  occasionSlug: string | null
  createdListId: string | null
}

const UNTOUCHED_FIRST_VISIT: FirstVisitState = { occasionSlug: null, createdListId: null }

export const useFirstVisitStore = create<FirstVisitState>()(() => UNTOUCHED_FIRST_VISIT)

export function pickFirstVisitOccasion(occasionSlug: string): void {
  useFirstVisitStore.setState({ occasionSlug })
}

export function markFirstListCreated(createdListId: string): void {
  useFirstVisitStore.setState({ createdListId })
}

export function resetFirstVisit(): void {
  useFirstVisitStore.setState(UNTOUCHED_FIRST_VISIT)
}
