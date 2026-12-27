'use client'

import { BowIcon } from '@/components/icons'
import { RetroTv } from '@/features/browse/components/category-objects'
import { useIsOnScreen } from '@/lib/use-is-on-screen'

export function ExtensionDemo(): React.JSX.Element {
  const { ref, isOnScreen } = useIsOnScreen<HTMLDivElement>()
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-playing={isOnScreen}
      className="extension-demo @max-[520px]:hidden"
    >
      <div className="demo-window">
        <div className="demo-bar">
          <span className="demo-dot" />
          <span className="demo-address" />
          <span className="demo-button">
            <BowIcon className="size-[22px] text-object-raspberry" />
          </span>
        </div>
        <div className="demo-page">
          <RetroTv className="demo-product" />
          <span className="demo-line" />
          <span className="demo-line" />
        </div>
      </div>
      <div className="demo-box">
        <span className="demo-lid" />
        <span className="demo-bow">
          <BowIcon className="size-[34px] text-object-raspberry" />
        </span>
      </div>
      <CursorArrow />
    </div>
  )
}

function CursorArrow(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" className="demo-cursor">
      <path
        d="M4 2l15 11-7 1-3 7z"
        strokeWidth="1.5"
        className="fill-object-cream stroke-object-ink"
      />
    </svg>
  )
}
