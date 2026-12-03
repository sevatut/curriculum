import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { EmployeeTableRow } from '@/widgets/employee-table/model/employee-table-row'
import { EmployeeAdminMenu } from '@/widgets/employee-table/ui/employee-admin-menu'

vi.mock('@/features/user/manage-user', () => ({
  UpdateUserModal: ({
    user,
    departments,
    positions,
    onClose,
  }: {
    user: { id: string }
    departments: unknown[]
    positions: unknown[]
    onClose: () => void
  }) => (
    <div role="dialog">
      редактирование {user.id}, отделов {departments.length}, должностей{' '}
      {positions.length}
      <button onClick={onClose}>закрыть</button>
    </div>
  ),
}))

vi.mock('@/features/user/delete-user', () => ({
  DeleteUserModal: ({
    userId,
    userName,
    onClose,
  }: {
    userId: string
    userName: string
    onClose: () => void
  }) => (
    <div role="dialog">
      удаление {userId} {userName}
      <button onClick={onClose}>закрыть</button>
    </div>
  ),
}))

const row: EmployeeTableRow = {
  id: 'u1',
  avatar: '',
  displayName: 'Анна Иванова',
  firstName: 'Анна',
  lastName: 'Иванова',
  email: 'anna@example.com',
  role: 'Employee',
  departmentId: 'd1',
  department: 'DEV',
  positionId: 'p1',
  position: 'Инженер',
}
const departments = [{ value: 'd1', label: 'DEV' }]
const positions = [
  { value: 'p1', label: 'Инженер' },
  { value: 'p2', label: 'Аналитик' },
]

async function openMenu(deletable: boolean) {
  render(
    <EmployeeAdminMenu
      row={row}
      deletable={deletable}
      departments={departments}
      positions={positions}
    />,
  )
  await userEvent.click(screen.getByRole('button', { name: 'menu.label' }))
  await screen.findByRole('menu')
}

describe('EmployeeAdminMenu', () => {
  it('показывает только кнопку меню, пока оно закрыто', () => {
    render(
      <EmployeeAdminMenu
        row={row}
        deletable
        departments={departments}
        positions={positions}
      />,
    )

    expect(screen.getByRole('button', { name: 'menu.label' })).toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('для удаляемого пользователя в меню два пункта', async () => {
    await openMenu(true)

    expect(screen.getByRole('menuitem', { name: 'menu.update' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'menu.delete' })).toBeInTheDocument()
  })

  it('если удалять нельзя, пункта «Удалить» нет', async () => {
    await openMenu(false)

    expect(screen.getByRole('menuitem', { name: 'menu.update' })).toBeInTheDocument()
    expect(
      screen.queryByRole('menuitem', { name: 'menu.delete' }),
    ).not.toBeInTheDocument()
  })

  it('«Редактировать» открывает модалку со справочниками', async () => {
    await openMenu(true)

    await userEvent.click(screen.getByRole('menuitem', { name: 'menu.update' }))

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'редактирование u1, отделов 1, должностей 2',
    )
  })

  it('«Удалить» открывает модалку с id и именем', async () => {
    await openMenu(true)

    await userEvent.click(screen.getByRole('menuitem', { name: 'menu.delete' }))

    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'удаление u1 Анна Иванова',
    )
  })

  it('закрытие модалки скрывает её', async () => {
    await openMenu(true)

    await userEvent.click(screen.getByRole('menuitem', { name: 'menu.update' }))
    await userEvent.click(await screen.findByRole('button', { name: 'закрыть' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
