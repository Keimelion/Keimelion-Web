import { AppPaths, buildNewListPath } from '@/lib/app-paths'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

interface StartListPathInput {
  occasionTypeId: string | null
  isSignedIn: boolean
}

export function buildStartListPath({ occasionTypeId, isSignedIn }: StartListPathInput): string {
  const newListPath = occasionTypeId === null ? AppPaths.NEW_LIST : buildNewListPath(occasionTypeId)
  return isSignedIn ? newListPath : buildAuthPathKeepingReturn(AppPaths.SIGNUP, newListPath)
}
