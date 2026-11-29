import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { deleteUserAction } from '@/features/user/delete-user/api/delete-user-action'
import { DeleteUserModal } from '@/features/user/delete-user'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'ru' }),
}))

vi.mock('@/features/user/delete-user/api/delete-user-action', () => ({
  deleteUserAction: vi.fn(),
}))

const remove = vi.mocked(deleteUserAction)

function renderModal(onClose = vi.fn()) {
  render(<DeleteUserModal userId="u1" userName="Анна" onClose={onClose} />)
  return onClose
}

describe('DeleteUserModal', () => {
  beforeEach(() => {
    remove.mockResolvedValue({})
  })

  it('показывает заголовок и сообщение с именем пользователя', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'deleteUser.title' }),
    ).toBeInTheDocument()
    expect(screen.getByText('deleteUser.message {"name":"Анна"}')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('подтверждение вызывает deleteUserAction(lng, userId) и закрывает модалку', async () => {
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'deleteUser.submit' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(remove).toHaveBeenCalledWith('ru', 'u1')
  })

  it.each([
    ['forbidden', 'deleteUser.errorForbidden'],
    ['generic', 'deleteUser.errorGeneric'],
  ] as const)(
    'ошибка %s показывает сообщение и не закрывает модалку',
    async (error, key) => {
      remove.mockResolvedValue({ error })
      const onClose = renderModal()

      await userEvent.click(screen.getByRole('button', { name: 'deleteUser.submit' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(key)
      expect(onClose).not.toHaveBeenCalled()
    },
  )

  it('пока идёт удаление, кнопка подтверждения заблокирована', async () => {
    let finish: (value: { error?: 'generic' }) => void = () => {}
    remove.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'deleteUser.submit' }))
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'deleteUser.submit' })).toBeDisabled(),
    )

    await act(async () => finish({}))
  })

  it('отмена закрывает модалку без удаления', async () => {
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(remove).not.toHaveBeenCalled()
  })
})
