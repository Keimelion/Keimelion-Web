import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithQueryClient } from '@/test/test-utils'
import { LeaveListDialog } from './components/leave-list-dialog'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const collaboratorsApi = vi.hoisted(() => ({
  leaveList: vi.fn<(listId: string) => Promise<void>>(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/data-access/collaborators/collaborators.api', () => collaboratorsApi)

const LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const LIST_TITLE = 'Baby Nour'

beforeEach(() => {
  vi.clearAllMocks()
  collaboratorsApi.leaveList.mockResolvedValue(undefined)
})

describe('LeaveListDialog', () => {
  it('lets an editor leave the list after a confirmation', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(
      <LeaveListDialog listId={LIST_ID} listTitle={LIST_TITLE} onClose={vi.fn()} />,
    )

    const confirm = screen.getByRole('alertdialog', { name: `Leave “${LIST_TITLE}”?` })
    await user.click(within(confirm).getByRole('button', { name: 'Leave the list' }))

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/lists')
    })
    expect(collaboratorsApi.leaveList).toHaveBeenCalledWith(LIST_ID)
  })
})
