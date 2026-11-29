import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AuthForm, authFieldClassName } from '@/features/auth/ui/auth-form'

describe('AuthForm', () => {
  it('рендерит поля и кнопку отправки', () => {
    render(
      <AuthForm action={vi.fn()} submitLabel="Войти">
        <input aria-label="email" />
      </AuthForm>,
    )

    expect(screen.getByRole('textbox', { name: 'email' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Войти' })).toHaveAttribute(
      'type',
      'submit',
    )
  })

  it('не показывает ошибку, пока её нет', () => {
    render(
      <AuthForm action={vi.fn()} submitLabel="Войти">
        x
      </AuthForm>,
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('показывает ошибку в role="alert"', () => {
    render(
      <AuthForm action={vi.fn()} submitLabel="Войти" error="Неверный пароль">
        x
      </AuthForm>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Неверный пароль')
  })

  it('pending блокирует кнопку', () => {
    render(
      <AuthForm action={vi.fn()} submitLabel="Войти" pending>
        x
      </AuthForm>,
    )

    expect(screen.getByRole('button', { name: 'Войти' })).toBeDisabled()
  })

  it('вызывает onSubmit при отправке', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <AuthForm action={vi.fn()} submitLabel="Войти" onSubmit={onSubmit}>
        x
      </AuthForm>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('вызывает action с FormData, когда onSubmit не отменяет отправку', async () => {
    const action = vi.fn()
    render(
      <AuthForm action={action} submitLabel="Войти">
        <input name="email" defaultValue="a@b.co" aria-label="email" />
      </AuthForm>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Войти' }))

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect((action.mock.calls[0][0] as FormData).get('email')).toBe('a@b.co')
  })

  it('форма отключает нативную валидацию браузера', () => {
    const { container } = render(
      <AuthForm action={vi.fn()} submitLabel="Войти">
        x
      </AuthForm>,
    )

    expect(container.querySelector('form')).toHaveAttribute('novalidate')
  })

  it('экспортирует класс для полей', () => {
    expect(authFieldClassName).toContain('h-12')
  })
})
