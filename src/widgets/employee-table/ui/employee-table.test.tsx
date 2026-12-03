import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { setTestLanguage } from '@/test/i18n'
import type { EmployeeTableRow } from '@/widgets/employee-table/model/employee-table-row'
import { EmployeeTable } from '@/widgets/employee-table/ui/employee-table'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'ru' }),
}))

vi.mock('@/features/user/manage-user', () => ({
  CreateUserButton: () => <button>создать сотрудника</button>,
}))

vi.mock('@/widgets/employee-table/ui/employee-row-actions', () => ({
  EmployeeRowActions: ({ row }: { row: { id: string } }) => (
    <span>действия {row.id}</span>
  ),
}))

const row = (
  id: string,
  firstName: string,
  lastName: string,
  department = 'DEV',
): EmployeeTableRow => ({
  id,
  avatar: '',
  displayName: `${firstName} ${lastName}`,
  firstName,
  lastName,
  email: `${id}@b.co`,
  role: 'Employee',
  departmentId: '',
  department,
  positionId: '',
  position: 'Инженер',
})

const rows = [row('u2', 'Борис', 'Петров', 'QA'), row('u1', 'Анна', 'Иванова')]
const catalogs = { departments: [], positions: [] }
const admin = { id: 'a1', role: 'Admin' as const }

function renderTable(
  actor: React.ComponentProps<typeof EmployeeTable>['actor'] = null,
) {
  return render(<EmployeeTable rows={rows} actor={actor} {...catalogs} />)
}

function visibleNames() {
  return screen
    .getAllByRole('link', { name: /^(Анна|Борис)/ })
    .map((link) => link.textContent)
}

describe('EmployeeTable', () => {
  beforeEach(() => setTestLanguage('ru'))

  it('рендерит таблицу с подписью и заголовками колонок', () => {
    renderTable()

    expect(screen.getByRole('table', { name: 'nav.employees' })).toBeInTheDocument()
    ;[
      'column.firstName',
      'column.lastName',
      'column.email',
      'column.department',
      'column.position',
      'actions',
    ].forEach((label) => {
      expect(screen.getByRole('columnheader', { name: label })).toBeInTheDocument()
    })
  })

  it('каждая строка — ссылка на профиль с учётом языка', () => {
    renderTable()

    expect(screen.getByRole('link', { name: 'Анна Иванова' })).toHaveAttribute(
      'href',
      '/ru/employees/u1/profile',
    )
  })

  it('показывает действия строк', () => {
    renderTable()

    expect(screen.getByText('действия u1')).toBeInTheDocument()
    expect(screen.getByText('действия u2')).toBeInTheDocument()
  })

  it('поиск фильтрует по имени и фамилии', async () => {
    renderTable()

    await userEvent.type(screen.getByRole('searchbox', { name: 'search' }), 'иванова')

    expect(visibleNames()).toEqual(['Анна Иванова'])
  })

  it('если ничего не найдено, показывает empty', async () => {
    renderTable()

    await userEvent.type(screen.getByRole('searchbox'), 'несуществующий')

    expect(screen.getByText('empty')).toBeInTheDocument()
  })

  it('кнопка создания сотрудника видна только админу', () => {
    const { unmount } = renderTable(null)
    expect(
      screen.queryByRole('button', { name: 'создать сотрудника' }),
    ).not.toBeInTheDocument()
    unmount()

    const { unmount: unmountEmployee } = renderTable({ id: 'e1', role: 'Employee' })
    expect(
      screen.queryByRole('button', { name: 'создать сотрудника' }),
    ).not.toBeInTheDocument()
    unmountEmployee()

    renderTable(admin)
    expect(
      screen.getByRole('button', { name: 'создать сотрудника' }),
    ).toBeInTheDocument()
  })

  it('сортировка по имени меняет порядок строк', async () => {
    renderTable()
    expect(visibleNames()).toEqual(['Борис Петров', 'Анна Иванова'])

    await userEvent.click(screen.getByRole('button', { name: 'column.firstName' }))

    expect(visibleNames()).toEqual(['Анна Иванова', 'Борис Петров'])
  })
})
