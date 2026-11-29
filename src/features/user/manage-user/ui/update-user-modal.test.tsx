import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { updateUserAction } from '@/features/user/manage-user/api/update-user-action'
import { UpdateUserModal } from '@/features/user/manage-user/ui/update-user-modal'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'ru' }),
}))

vi.mock('@/features/user/manage-user/api/update-user-action', () => ({
  updateUserAction: vi.fn(),
}))

const update = vi.mocked(updateUserAction)
const user = {
  id: 'u1',
  email: 'anna@example.com',
  firstName: 'Анна',
  lastName: 'Иванова',
  departmentId: 'd1',
  positionId: 'p1',
  role: 'Admin' as const,
}
const departments = [{ value: 'd1', label: 'Разработка' }]
const positions = [{ value: 'p1', label: 'Инженер' }]

function renderModal(onClose = vi.fn()) {
  render(
    <UpdateUserModal
      user={user}
      departments={departments}
      positions={positions}
      onClose={onClose}
    />,
  )
  return onClose
}

describe('UpdateUserModal', () => {
  beforeEach(() => {
    update.mockResolvedValue({})
  })

  it('показывает заблокированные email и пароль', () => {
    renderModal()

    const email = screen.getByRole('textbox', { name: 'userForm.email' })
    expect(email).toHaveValue('anna@example.com')
    expect(email).toBeDisabled()
    expect(screen.getByLabelText('userForm.password')).toBeDisabled()
  })

  it('подставляет текущие данные пользователя', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'updateUser.title' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'profile.firstName' })).toHaveValue(
      'Анна',
    )
    expect(
      screen.getByRole('button', { name: 'profile.department' }),
    ).toHaveTextContent('Разработка')
    expect(screen.getByRole('button', { name: 'userForm.role' })).toHaveTextContent(
      'role.admin',
    )
  })

  it('сохраняет изменения через updateUserAction(lng, userId, …)', async () => {
    const onClose = renderModal()

    const firstName = screen.getByRole('textbox', { name: 'profile.firstName' })
    await userEvent.clear(firstName)
    await userEvent.type(firstName, 'Мария')
    await userEvent.click(screen.getByRole('button', { name: 'updateUser.submit' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    const [lng, userId, , formData] = update.mock.calls[0]
    expect(lng).toBe('ru')
    expect(userId).toBe('u1')
    expect(formData.get('firstName')).toBe('Мария')
    expect(formData.get('role')).toBe('Admin')
    expect(formData.has('email')).toBe(false)
  })
})
