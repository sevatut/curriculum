import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from '@/shared/ui/button'

describe('Button', () => {
  it('рендерит кнопку с текстом и data-slot', () => {
    render(<Button>Сохранить</Button>)

    const button = screen.getByRole('button', { name: 'Сохранить' })
    expect(button).toHaveAttribute('data-slot', 'button')
  })

  it('вызывает onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Нажми</Button>)

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('не вызывает onClick, когда disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Нажми
      </Button>,
    )

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('по умолчанию использует вариант primary', () => {
    render(<Button>Кнопка</Button>)

    expect(screen.getByRole('button')).toHaveClass('bg-primary')
  })

  it('применяет выбранный вариант и размер', () => {
    render(
      <Button variant="outlined" size="compact">
        Кнопка
      </Button>,
    )

    const button = screen.getByRole('button')
    expect(button).toHaveClass('border-primary/50')
    expect(button).toHaveClass('h-10')
  })

  it('добавляет пользовательский className', () => {
    render(<Button className="my-class">Кнопка</Button>)

    expect(screen.getByRole('button')).toHaveClass('my-class')
  })

  it('пробрасывает type', () => {
    render(<Button type="submit">Отправить</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })
})
