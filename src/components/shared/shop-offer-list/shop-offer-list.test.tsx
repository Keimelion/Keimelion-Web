import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ShopOfferList } from './shop-offer-list'

describe('ShopOfferList', () => {
  it('links every shop that has a link, names the gift for screen readers and shows the price', () => {
    render(
      <ShopOfferList
        title="Where to buy"
        offers={[
          {
            id: 'atelier',
            shopName: 'Atelier Cuisine',
            priceLabel: '€89.00',
            href: 'https://api.example/click/atelier',
            linkLabel: 'Open Casserole at this shop',
          },
          {
            id: 'market',
            shopName: 'Local market',
            priceLabel: null,
            href: null,
            linkLabel: 'Open Casserole at this shop',
          },
        ]}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Where to buy' })).toBeInTheDocument()
    const link = screen.getByRole('link', { name: /Atelier Cuisine/ })
    expect(link).toHaveAttribute('href', 'https://api.example/click/atelier')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveTextContent('€89.00')
    expect(link).toHaveAccessibleName(/Open Casserole at this shop/)
    expect(screen.getByText('Local market').closest('a')).toBeNull()
  })

  it('renders nothing without offers', () => {
    const { container } = render(<ShopOfferList title="Where to buy" offers={[]} />)

    expect(container).toBeEmptyDOMElement()
  })
})
