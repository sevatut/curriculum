import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { createUserAction } from '@/features/user/manage-user/api/create-user-action'
import { CreateUserModal } from '@/features/user/manage-user/ui/create-user-modal'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'en' }),
}))

vi.mock('@/features/user/manage-user/api/create-user-action', () => ({
  createUserAction: vi.fn(),
}))

const create = vi.mocked(createUserAction)
const departments = [{ value: 'd1', label: 'Разработка' }]
const positions = [{ value: 'p1', label: 'Инженер' }]

function renderModal(onClose = vi.fn()) {
  render(
    <CreateUserModal
      departments={departments}
      positions={positions}
      onClose={onClose}
    />,
  )
  return onClose
}

describe('CreateUserModal', () => {
  beforeEach(() => {
    create.mockResolvedValue({})
  })

  it('показывает заголовок, поля учётной записи и профиля', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'createUser.title' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'userForm.email' })).toHaveAttribute(
      'type',
      'email',
    )
    expect(screen.getByLabelText('userForm.password')).toHaveAttribute(
      'type',
      'password',
    )
    expect(screen.getByRole('textbox', { name: 'profile.firstName' })).toHaveValue('')
    expect(screen.getByRole('button', { name: 'userForm.role' })).toHaveTextContent(
      'role.employee',
    )
  })

  it('отправляет введённые данные в createUserAction(lng, …)', async () => {
    const onClose = renderModal()

    await userEvent.type(
      screen.getByRole('textbox', { name: 'userForm.email' }),
      'a@b.co',
    )
    await userEvent.type(screen.getByLabelText('userForm.password'), '12345678')
    await userEvent.type(
      screen.getByRole('textbox', { name: 'profile.firstName' }),
      'Анна',
    )
    await userEvent.type(
      screen.getByRole('textbox', { name: 'profile.lastName' }),
      'Иванова',
    )
    await userEvent.click(screen.getByRole('button', { name: 'profile.department' }))
    await userEvent.click(screen.getByRole('option', { name: 'Разработка' }))
    await userEvent.click(screen.getByRole('button', { name: 'createUser.submit' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    const [lng, , formData] = create.mock.calls[0]
    expect(lng).toBe('en')
    expect(Object.fromEntries(formData.entries())).toEqual({
      email: 'a@b.co',
      password: '12345678',
      firstName: 'Анна',
      lastName: 'Иванова',
      departmentId: 'd1',
      positionId: '',
      role: 'Employee',
    })
  })

  it('показывает серверную ошибку и не закрывает модалку', async () => {
    create.mockResolvedValue({ error: 'emailTaken' })
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'createUser.submit' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'userForm.errorEmailTaken',
    )
    expect(onClose).not.toHaveBeenCalled()
  })
})
