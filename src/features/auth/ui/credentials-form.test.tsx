import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { loginAction, signupAction } from '@/features/auth/api/auth-actions'
import { CredentialsForm } from '@/features/auth/ui/credentials-form'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'en' }),
}))

vi.mock('@/features/auth/api/auth-actions', () => ({
  loginAction: vi.fn(),
  signupAction: vi.fn(),
}))

const login = vi.mocked(loginAction)
const signup = vi.mocked(signupAction)

async function fill(email: string, password: string) {
  const emailField = screen.getByRole('textbox', { name: 'email' })
  const passwordField = screen.getByLabelText('password')
  await userEvent.clear(emailField)
  await userEvent.clear(passwordField)
  if (email) await userEvent.type(emailField, email)
  if (password) await userEvent.type(passwordField, password)
}

describe('CredentialsForm', () => {
  beforeEach(() => {
    login.mockResolvedValue({})
    signup.mockResolvedValue({})
  })

  describe('login', () => {
    it('рендерит поля и кнопку «login»', () => {
      render(<CredentialsForm intent="login" />)

      expect(screen.getByRole('textbox', { name: 'email' })).toHaveAttribute(
        'autocomplete',
        'email',
      )
      expect(screen.getByLabelText('password')).toHaveAttribute(
        'autocomplete',
        'current-password',
      )
      expect(screen.getByRole('button', { name: 'login' })).toBeInTheDocument()
    })

    it('вызывает loginAction с языком и данными формы', async () => {
      render(<CredentialsForm intent="login" />)

      await fill('user@example.com', 'secret')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      await vi.waitFor(() => expect(login).toHaveBeenCalledTimes(1))
      const [lng, , formData] = login.mock.calls[0]
      expect(lng).toBe('en')
      expect((formData as FormData).get('email')).toBe('user@example.com')
      expect((formData as FormData).get('password')).toBe('secret')
      expect(signup).not.toHaveBeenCalled()
    })

    it('пустые поля: показывает ошибку required и не отправляет форму', async () => {
      render(<CredentialsForm intent="login" />)

      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('error.required')
      expect(login).not.toHaveBeenCalled()
    })

    it('некорректный email: показывает invalidEmail', async () => {
      render(<CredentialsForm intent="login" />)

      await fill('not-an-email', 'secret')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('error.invalidEmail')
      expect(login).not.toHaveBeenCalled()
    })

    it('короткий пароль на логине допустим', async () => {
      render(<CredentialsForm intent="login" />)

      await fill('user@example.com', '1')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      await vi.waitFor(() => expect(login).toHaveBeenCalledTimes(1))
    })

    it('показывает ошибку, вернувшуюся с сервера', async () => {
      login.mockResolvedValue({ error: 'invalidCredentials' })
      render(<CredentialsForm intent="login" />)

      await fill('user@example.com', 'secret')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'error.invalidCredentials',
      )
    })

    it('неизвестную серверную ошибку заменяет на generic', async () => {
      login.mockResolvedValue({ error: 'something-weird' })
      render(<CredentialsForm intent="login" />)

      await fill('user@example.com', 'secret')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('error.generic')
    })

    it('после исправления данных локальная ошибка пропадает', async () => {
      render(<CredentialsForm intent="login" />)

      await userEvent.click(screen.getByRole('button', { name: 'login' }))
      expect(await screen.findByRole('alert')).toBeInTheDocument()

      await fill('user@example.com', 'secret')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      await vi.waitFor(() =>
        expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
      )
    })

    it('во время отправки кнопка заблокирована, ошибка скрыта', async () => {
      let finish: (value: { error?: string }) => void = () => {}
      login.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
      render(<CredentialsForm intent="login" />)

      await fill('user@example.com', 'secret')
      await userEvent.click(screen.getByRole('button', { name: 'login' }))

      await vi.waitFor(() =>
        expect(screen.getByRole('button', { name: 'login' })).toBeDisabled(),
      )
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()

      finish({ error: 'generic' })
      expect(await screen.findByRole('alert')).toHaveTextContent('error.generic')
    })
  })

  describe('signup', () => {
    it('рендерит кнопку «action» и new-password', () => {
      render(<CredentialsForm intent="signup" />)

      expect(screen.getByRole('button', { name: 'action' })).toBeInTheDocument()
      expect(screen.getByLabelText('password')).toHaveAttribute(
        'autocomplete',
        'new-password',
      )
    })

    it('слабый пароль: показывает weakPassword и не вызывает signupAction', async () => {
      render(<CredentialsForm intent="signup" />)

      await fill('user@example.com', '123')
      await userEvent.click(screen.getByRole('button', { name: 'action' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('error.weakPassword')
      expect(signup).not.toHaveBeenCalled()
    })

    it('валидные данные вызывают signupAction', async () => {
      render(<CredentialsForm intent="signup" />)

      await fill('user@example.com', '12345678')
      await userEvent.click(screen.getByRole('button', { name: 'action' }))

      await vi.waitFor(() => expect(signup).toHaveBeenCalledTimes(1))
      expect(login).not.toHaveBeenCalled()
    })

    it('показывает emailTaken с сервера', async () => {
      signup.mockResolvedValue({ error: 'emailTaken' })
      render(<CredentialsForm intent="signup" />)

      await fill('user@example.com', '12345678')
      await userEvent.click(screen.getByRole('button', { name: 'action' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('error.emailTaken')
    })
  })
})
