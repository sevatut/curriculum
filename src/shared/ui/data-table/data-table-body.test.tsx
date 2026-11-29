import { render, screen, within } from '@testing-library/react'

import { DataTableBody } from '@/shared/ui/data-table/data-table-body'
import type { DataTableColumn } from '@/shared/ui/data-table/types'

type Row = { id: string; name: string; role: string }

const columns: DataTableColumn<Row>[] = [
  { id: 'name', label: 'Имя', cell: (row) => row.name },
  { id: 'role', label: 'Роль', cell: (row) => row.role },
]

const rows: Row[] = [
  { id: '1', name: 'Анна', role: 'Dev' },
  { id: '2', name: 'Борис', role: 'QA' },
]

function renderBody(
  props: Partial<React.ComponentProps<typeof DataTableBody<Row>>> = {},
) {
  return render(
    <table>
      <DataTableBody
        columns={columns}
        rows={rows}
        columnCount={2}
        emptyLabel="Нет данных"
        {...props}
      />
    </table>,
  )
}

describe('DataTableBody', () => {
  it('показывает emptyLabel, когда строк нет', () => {
    renderBody({ rows: [] })

    const cell = screen.getByText('Нет данных')
    expect(cell).toHaveAttribute('colspan', '2')
  })

  it('рендерит ячейки каждой строки', () => {
    renderBody()

    expect(screen.getAllByRole('row')).toHaveLength(2)
    expect(screen.getByText('Анна')).toBeInTheDocument()
    expect(screen.getByText('QA')).toBeInTheDocument()
    expect(screen.queryByText('Нет данных')).not.toBeInTheDocument()
  })

  it('без rowHref ссылок нет', () => {
    renderBody()

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('с rowHref добавляет ссылку на строку с доступной подписью из rowLabel', () => {
    renderBody({
      rowHref: (row) => `/employees/${row.id}`,
      rowLabel: (row) => `Открыть ${row.name}`,
    })

    const link = screen.getByRole('link', { name: 'Открыть Анна' })
    expect(link).toHaveAttribute('href', '/employees/1')
    expect(screen.getByRole('link', { name: 'Открыть Борис' })).toHaveAttribute(
      'href',
      '/employees/2',
    )
  })

  it('без rowLabel использует id строки как подпись', () => {
    renderBody({ rowHref: (row) => `/x/${row.id}` })

    expect(screen.getByRole('link', { name: '1' })).toBeInTheDocument()
  })

  it('ссылка есть только в первой ячейке с подписью, остальные скрыты от a11y', () => {
    const { container } = renderBody({ rowHref: (row) => `/x/${row.id}` })

    const firstRow = container.querySelector('tr') as HTMLElement
    const links = firstRow.querySelectorAll('a')
    expect(links).toHaveLength(2)
    expect(links[0]).not.toHaveAttribute('aria-hidden')
    expect(links[1]).toHaveAttribute('aria-hidden', 'true')
    expect(links[1]).toHaveAttribute('tabindex', '-1')
  })

  it('рендерит renderActions в отдельной ячейке', () => {
    renderBody({ renderActions: (row) => <button>Действие {row.id}</button> })

    expect(screen.getByRole('button', { name: 'Действие 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Действие 2' })).toBeInTheDocument()
  })

  it('рендерит renderDetails отдельной строкой на всю ширину', () => {
    renderBody({ columnCount: 3, renderDetails: (row) => <p>Детали {row.name}</p> })

    const details = screen.getByText('Детали Анна')
    expect(details.closest('td')).toHaveAttribute('colspan', '3')
    expect(
      within(details.closest('tbody') as HTMLElement).getAllByRole('row'),
    ).toHaveLength(2)
  })
})
