import { render } from '@testing-library/react'

import { NavIcon } from '@/widgets/app-sidebar/ui/nav-icon'

const shape = { width: 20, height: 12, className: 'h-3 w-5', path: 'M0 0L10 10' }

describe('NavIcon', () => {
  it('рисует svg с размерами, viewBox и путём из shape', () => {
    const { container } = render(<NavIcon shape={shape} />)

    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('width', '20')
    expect(svg).toHaveAttribute('height', '12')
    expect(svg).toHaveAttribute('viewBox', '0 0 20 12')
    expect(svg?.querySelector('path')).toHaveAttribute('d', 'M0 0L10 10')
  })

  it('декоративная иконка скрыта от скринридеров', () => {
    const { container } = render(<NavIcon shape={shape} />)

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('объединяет класс из shape с переданным className', () => {
    const { container } = render(<NavIcon shape={shape} className="text-red-500" />)

    expect(container.querySelector('svg')).toHaveClass('h-3', 'w-5', 'text-red-500')
  })
})
