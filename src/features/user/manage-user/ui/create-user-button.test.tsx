import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CreateUserButton } from '@/features/user/manage-user/ui/create-user-button'

vi.mock('@/features/user/manage-user/ui/create-user-modal', () => ({
  CreateUserModal: ({
    departments,
    positions,
    onClose,
  }: {
    departments: unknown[]
    positions: unknown[]
    onClose: () => void
  }) => (
    <div role="dialog">
      Отделов: {departments.length}, должностей: {positions.length}
      <button onClick={onClose}>закрыть</button>
    </div>
  ),
}))

const departments = [{ value: 'd1', label: 'Разработка' }]
const positions = [
  { value: 'p1', label: 'Инженер' },
  { value: 'p2', label: 'Аналитик' },
]

describe('CreateUserButton', () => {
  it('показывает кнопку и не показывает модалку по умолчанию', () => {
    render(<CreateUserButton departments={departments} positions={positions} />)

    expect(
      screen.getByRole('button', { name: 'createUser.button' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('по клику открывает модалку и передаёт ей справочники', async () => {
    render(<CreateUserButton departments={departments} positions={positions} />)

    await userEvent.click(screen.getByRole('button', { name: 'createUser.button' }))

    expect(screen.getByRole('dialog')).toHaveTextContent('Отделов: 1, должностей: 2')
  })

  it('закрытие скрывает модалку', async () => {
    render(<CreateUserButton departments={departments} positions={positions} />)

    await userEvent.click(screen.getByRole('button', { name: 'createUser.button' }))
    await userEvent.click(screen.getByRole('button', { name: 'закрыть' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('пробрасывает className на кнопку', () => {
    render(
      <CreateUserButton
        departments={departments}
        positions={positions}
        className="extra"
      />,
    )

    expect(screen.getByRole('button', { name: 'createUser.button' })).toHaveClass(
      'extra',
    )
  })
})
