import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useReturnFocusToOpener } from './use-return-focus-to-opener'

function appendButton(): HTMLButtonElement {
  const button = document.createElement('button')
  document.body.append(button)
  return button
}

describe('useReturnFocusToOpener', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it('gives focus back to the element focused when the dialog opened', () => {
    const opener = appendButton()
    const elsewhere = appendButton()
    const { result } = renderHook(() => useReturnFocusToOpener())

    opener.focus()
    result.current.onOpenAutoFocus()
    elsewhere.focus()
    const event = new Event('focus.close', { cancelable: true })
    result.current.onCloseAutoFocus(event)

    expect(opener).toHaveFocus()
    expect(event.defaultPrevented).toBe(true)
  })

  it('leaves focus alone when the consumer already moved it', () => {
    const opener = appendButton()
    const target = appendButton()
    const { result } = renderHook(() => useReturnFocusToOpener())

    opener.focus()
    result.current.onOpenAutoFocus()
    const event = new Event('focus.close', { cancelable: true })
    event.preventDefault()
    target.focus()
    result.current.onCloseAutoFocus(event)

    expect(target).toHaveFocus()
  })

  it('lets Radix decide when the opener left the page', () => {
    const opener = appendButton()
    const { result } = renderHook(() => useReturnFocusToOpener())

    opener.focus()
    result.current.onOpenAutoFocus()
    opener.remove()
    const event = new Event('focus.close', { cancelable: true })
    result.current.onCloseAutoFocus(event)

    expect(event.defaultPrevented).toBe(false)
  })
})
