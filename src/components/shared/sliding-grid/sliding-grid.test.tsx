import { render, screen, waitFor } from '@testing-library/react'
import { motion } from 'motion/react'
import { describe, expect, it } from 'vitest'
import { SlidingGrid } from './sliding-grid'

const FAINT = 0.3

interface GiftGridProps {
  ids: string[]
  isLate?: boolean
}

function GiftGrid({ ids, isLate = false }: GiftGridProps): React.JSX.Element {
  return (
    <SlidingGrid
      label="Gifts"
      items={ids.map((id) => ({ id }))}
      renderItem={({ id }) => (
        <>
          {id}
          {isLate ? <motion.span data-testid={id} initial={{ opacity: FAINT }} /> : null}
        </>
      )}
    />
  )
}

describe('SlidingGrid', () => {
  it('puts a leaving card out of reach at once, then removes it', async () => {
    const { rerender } = render(<GiftGrid ids={['Tea set', 'Lamp']} />)

    rerender(<GiftGrid ids={['Lamp']} />)

    expect(screen.getByText('Tea set')).toHaveAttribute('inert')
    expect(screen.getByText('Lamp')).not.toHaveAttribute('inert')
    await waitFor(() => {
      expect(screen.queryByText('Tea set')).not.toBeInTheDocument()
    })
  })

  it('ends on the last items when they change quickly', async () => {
    const { rerender } = render(<GiftGrid ids={['Tea set', 'Lamp']} />)

    rerender(<GiftGrid ids={['Lamp']} />)
    rerender(<GiftGrid ids={['Tea set']} />)

    await waitFor(() => {
      expect(screen.queryByText('Lamp')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Tea set')).not.toHaveAttribute('inert')
  })

  it('lets the animations inside a card already there play', () => {
    const { rerender } = render(<GiftGrid ids={['Lamp']} />)

    rerender(<GiftGrid ids={['Lamp']} isLate />)

    expect(screen.getByTestId('Lamp')).toHaveStyle({ opacity: String(FAINT) })
  })
})
