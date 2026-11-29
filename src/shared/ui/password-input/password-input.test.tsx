import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { PasswordInput } from '@/shared/ui/password-input/password-input'

function getField(container: HTMLElement) {
  return container.querySelector('input') as HTMLInputElement
}

describe('PasswordInput', () => {
  it('по умолчанию скрывает пароль', () => {
    const { container } = render(<PasswordInput label="Пароль" name="password" />)

    expect(getField(container)).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'password.show' })).toBeInTheDocument()
  })

  it('по клику показывает пароль и меняет подпись кнопки', async () => {
    const { container } = render(<PasswordInput label="Пароль" />)

    await userEvent.click(screen.getByRole('button', { name: 'password.show' }))

    expect(getField(container)).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'password.hide' })).toBeInTheDocument()
  })

  it('повторный клик снова скрывает пароль', async () => {
    const { container } = render(<PasswordInput label="Пароль" />)

    await userEvent.click(screen.getByRole('button', { name: 'password.show' }))
    await userEvent.click(screen.getByRole('button', { name: 'password.hide' }))

    expect(getField(container)).toHaveAttribute('type', 'password')
  })

  it('кнопка переключения не отправляет форму', () => {
    render(<PasswordInput label="Пароль" />)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('сохраняет введённое значение при переключении видимости', async () => {
    const { container } = render(<PasswordInput label="Пароль" />)

    await userEvent.type(getField(container), 'secret')
    await userEvent.click(screen.getByRole('button'))

    expect(getField(container)).toHaveValue('secret')
  })
})
