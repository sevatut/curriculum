import { render, screen } from '@testing-library/react'

import type { EmployeeTableRow } from '@/widgets/employee-table/model/employee-table-row'
import { EmployeeRowActions } from '@/widgets/employee-table/ui/employee-row-actions'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'ru' }),
}))

vi.mock('@/widgets/employee-table/ui/employee-admin-menu', () => ({
  EmployeeAdminMenu: ({
    row,
    deletable,
  }: {
    row: { id: string }
    deletable: boolean
  }) => (
    <div>
      админ-меню {row.id} {deletable ? 'с удалением' : 'без удаления'}
    </div>
  ),
}))

const row: EmployeeTableRow = {
  id: 'u1',
  avatar: '',
  displayName: 'Анна',
  firstName: 'Анна',
  lastName: '',
  email: 'a@b.co',
  role: 'Employee',
  departmentId: '',
  department: '',
  positionId: '',
  position: '',
}
const catalogs = { departments: [], positions: [] }

describe('EmployeeRowActions', () => {
  it('сотрудник видит ссылку на профиль с учётом языка', () => {
    render(
      <EmployeeRowActions
        row={row}
        actor={{ id: 'e1', role: 'Employee' }}
        {...catalogs}
      />,
    )

    expect(screen.getByRole('link', { name: 'actions' })).toHaveAttribute(
      'href',
      '/ru/employees/u1/profile',
    )
  })

  it('неавторизованный пользователь тоже видит только ссылку', () => {
    render(<EmployeeRowActions row={row} actor={null} {...catalogs} />)

    expect(screen.getByRole('link', { name: 'actions' })).toBeInTheDocument()
    expect(screen.queryByText(/админ-меню/)).not.toBeInTheDocument()
  })

  it('админ видит меню управления с возможностью удаления чужой записи', () => {
    render(
      <EmployeeRowActions
        row={row}
        actor={{ id: 'a1', role: 'Admin' }}
        {...catalogs}
      />,
    )

    expect(screen.getByText('админ-меню u1 с удалением')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('админ не может удалить самого себя', () => {
    render(
      <EmployeeRowActions
        row={row}
        actor={{ id: 'u1', role: 'Admin' }}
        {...catalogs}
      />,
    )

    expect(screen.getByText('админ-меню u1 без удаления')).toBeInTheDocument()
  })
})
