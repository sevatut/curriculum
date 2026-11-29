import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SearchInput } from '@/shared/ui/search-input/search-input'

describe('SearchInput', () => {
  it('рендерит поле поиска с aria-label', () => {
    render(<SearchInput aria-label="Поиск" />)

    expect(screen.getByRole('searchbox', { name: 'Поиск' })).toBeInTheDocument()
  })

  it('показывает иконку поиска', () => {
    const { container } = render(<SearchInput aria-label="Поиск" />)

    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('вызывает onChange при вводе', async () => {
    const onChange = vi.fn()
    render(<SearchInput aria-label="Поиск" onChange={onChange} />)

    await userEvent.type(screen.getByRole('searchbox'), 'ab')

    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('работает как управляемое поле', () => {
    render(<SearchInput aria-label="Поиск" value="react" onChange={() => {}} />)

    expect(screen.getByRole('searchbox')).toHaveValue('react')
  })

  it('добавляет className на контейнер и пробрасывает ref на input', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(
      <SearchInput aria-label="Поиск" className="wrapper-extra" ref={ref} />,
    )

    expect(container.firstChild).toHaveClass('wrapper-extra')
    expect(ref.current).toBe(screen.getByRole('searchbox'))
  })
})
