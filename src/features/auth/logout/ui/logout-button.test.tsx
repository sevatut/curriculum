import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { logoutAction } from '@/features/auth/logout/api/logout-action'
import { LogoutButton } from '@/features/auth/logout/ui/logout-button'

vi.mock('@/features/auth/logout/api/logout-action', () => ({
  logoutAction: vi.fn(),
}))

describe('LogoutButton', () => {
  it('рендерит кнопку выхода с доступным названием', () => {
    render(<LogoutButton lng="en" />)

    expect(screen.getByRole('button', { name: 'logout' })).toHaveAttribute(
      'type',
      'submit',
    )
  })

  it('по клику вызывает logoutAction с текущим языком', async () => {
    render(<LogoutButton lng="ru" />)

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))

    await vi.waitFor(() => expect(logoutAction).toHaveBeenCalledTimes(1))
    expect(vi.mocked(logoutAction).mock.calls[0][0]).toBe('ru')
  })
})
