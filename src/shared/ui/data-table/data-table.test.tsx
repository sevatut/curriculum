import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { DataTable } from '@/shared/ui/data-table'
import type { DataTableColumn } from '@/shared/ui/data-table'

type Row = { id: string; name: string; age: string }

const columns: DataTableColumn<Row>[] = [
  { id: 'name', label: 'Имя', cell: (row) => row.name, sortValue: (row) => row.name },
  { id: 'age', label: 'Возраст', cell: (row) => row.age },
]

const rows: Row[] = [
  { id: '1', name: 'Борис', age: '30' },
  { id: '2', name: 'Анна', age: '25' },
  { id: '3', name: 'Виктор', age: '41' },
]

function renderTable(props: Partial<React.ComponentProps<typeof DataTable<Row>>> = {}) {
  return render(
    <DataTable
      columns={columns}
      rows={rows}
      caption="Сотрудники"
      emptyLabel="Пусто"
      locale="ru"
      {...props}
    />,
  )
}

function bodyNames() {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent)
}

describe('DataTable', () => {
  it('рендерит таблицу с подписью и заголовками колонок', () => {
    renderTable()

    expect(screen.getByRole('table', { name: 'Сотрудники' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Имя' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Возраст' })).toBeInTheDocument()
  })

  it('рендерит строки в исходном порядке', () => {
    renderTable()

    expect(bodyNames()).toEqual(['Борис', 'Анна', 'Виктор'])
  })

  it('показывает emptyLabel, когда строк нет', () => {
    renderTable({ rows: [] })

    expect(screen.getByText('Пусто')).toBeInTheDocument()
  })

  it('сортирует по клику: asc → desc', async () => {
    renderTable()
    const header = screen.getByRole('button', { name: 'Имя' })

    await userEvent.click(header)
    expect(bodyNames()).toEqual(['Анна', 'Борис', 'Виктор'])
    expect(screen.getByRole('columnheader', { name: 'Имя' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )

    await userEvent.click(header)
    expect(bodyNames()).toEqual(['Виктор', 'Борис', 'Анна'])
    expect(screen.getByRole('columnheader', { name: 'Имя' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('колонка без sortValue не сортируется', () => {
    renderTable()

    expect(
      within(screen.getByRole('columnheader', { name: 'Возраст' })).queryByRole(
        'button',
      ),
    ).not.toBeInTheDocument()
  })

  it('добавляет колонку действий с sr-only заголовком', () => {
    renderTable({
      actionsLabel: 'Действия',
      renderActions: (row) => <button>Меню {row.id}</button>,
    })

    expect(screen.getByRole('columnheader', { name: 'Действия' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Меню/ })).toHaveLength(3)
  })

  it('передаёт rowHref и rowLabel в строки', () => {
    renderTable({
      rowHref: (row) => `/people/${row.id}`,
      rowLabel: (row) => `Профиль ${row.name}`,
    })

    expect(screen.getByRole('link', { name: 'Профиль Анна' })).toHaveAttribute(
      'href',
      '/people/2',
    )
  })

  it('применяет className к таблице', () => {
    renderTable({ className: 'my-table' })

    expect(screen.getByRole('table')).toHaveClass('my-table', 'w-full')
  })
})
