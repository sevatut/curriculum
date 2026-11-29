import { useRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

import { useOutsidePointerDown } from '@/shared/ui/select-field/use-outside-pointer-down'

function Harness({ active, onOutside }: { active: boolean; onOutside: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useOutsidePointerDown(ref, active, onOutside)

  return (
    <div>
      <div ref={ref} data-testid="inside">
        <button>внутри</button>
      </div>
      <button>снаружи</button>
    </div>
  )
}

describe('useOutsidePointerDown', () => {
  it('вызывает callback при pointerdown вне элемента', () => {
    const onOutside = vi.fn()
    render(<Harness active onOutside={onOutside} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'снаружи' }))

    expect(onOutside).toHaveBeenCalledTimes(1)
  })

  it('не вызывает callback при pointerdown внутри элемента', () => {
    const onOutside = vi.fn()
    render(<Harness active onOutside={onOutside} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'внутри' }))

    expect(onOutside).not.toHaveBeenCalled()
  })

  it('ничего не делает, когда active=false', () => {
    const onOutside = vi.fn()
    render(<Harness active={false} onOutside={onOutside} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'снаружи' }))

    expect(onOutside).not.toHaveBeenCalled()
  })

  it('снимает слушатель при размонтировании', () => {
    const onOutside = vi.fn()
    const { unmount } = render(<Harness active onOutside={onOutside} />)

    unmount()
    fireEvent.pointerDown(document.body)

    expect(onOutside).not.toHaveBeenCalled()
  })
})
