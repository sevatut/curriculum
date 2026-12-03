import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import Input from '@/shared/ui/input/input'

describe('Input', () => {
  it('рендерит поле ввода и пробрасывает атрибуты', () => {
    render(<Input aria-label="Имя" placeholder="Введите имя" name="name" />)

    const input = screen.getByRole('textbox', { name: 'Имя' })
    expect(input).toHaveAttribute('placeholder', 'Введите имя')
    expect(input).toHaveAttribute('name', 'name')
  })

  it('принимает ввод и вызывает onChange', async () => {
    const onChange = vi.fn()
    render(<Input aria-label="Имя" onChange={onChange} />)

    await userEvent.type(screen.getByRole('textbox'), 'abc')

    expect(onChange).toHaveBeenCalledTimes(3)
    expect(screen.getByRole('textbox')).toHaveValue('abc')
  })

  it('пробрасывает ref на input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Input aria-label="Имя" ref={ref} />)

    expect(ref.current).toBeInstanceOf(HTMLInputElement)
  })

  it('добавляет className к базовым классам', () => {
    render(<Input aria-label="Имя" className="my-class" />)

    expect(screen.getByRole('textbox')).toHaveClass('my-class', 'w-full')
  })

  it('поддерживает disabled', () => {
    render(<Input aria-label="Имя" disabled />)

    expect(screen.getByRole('textbox')).toBeDisabled()
  })
})
