import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CreateButton } from '@/shared/ui/create-button'

describe('CreateButton', () => {
  it('рендерит кнопку с текстом', () => {
    render(<CreateButton>Создать</CreateButton>)

    expect(screen.getByRole('button', { name: 'Создать' })).toBeInTheDocument()
  })

  it('всегда имеет type="button"', () => {
    render(<CreateButton>Создать</CreateButton>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('вызывает onClick', async () => {
    const onClick = vi.fn()
    render(<CreateButton onClick={onClick}>Создать</CreateButton>)

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('скрывает иконку от скринридеров', () => {
    const { container } = render(<CreateButton>Создать</CreateButton>)

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('поддерживает disabled и className', () => {
    render(
      <CreateButton disabled className="extra">
        Создать
      </CreateButton>,
    )

    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveClass('extra')
  })
})
