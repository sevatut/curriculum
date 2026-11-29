import { render } from '@testing-library/react'

import { ChevronLeftIcon } from '@/shared/ui/chevron-left-icon'

describe('ChevronLeftIcon', () => {
  it('рендерит декоративную svg-иконку', () => {
    const { container } = render(<ChevronLeftIcon />)

    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('shrink-0')
  })

  it('принимает className и прочие svg-атрибуты', () => {
    const { container } = render(
      <ChevronLeftIcon className="text-red-500" width="20" />,
    )

    const svg = container.querySelector('svg')
    expect(svg).toHaveClass('text-red-500', 'shrink-0')
    expect(svg).toHaveAttribute('width', '20')
  })
})
