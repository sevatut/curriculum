import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { DataTableColumnHeader } from '@/shared/ui/data-table/data-table-column-header'
import type { DataTableColumn } from '@/shared/ui/data-table/types'

type Row = { id: string }

function renderHeader(
  column: DataTableColumn<Row>,
  direction: 'asc' | 'desc' | null = null,
  onSort = vi.fn(),
) {
  render(
    <table>
      <thead>
        <tr>
          <DataTableColumnHeader
            column={column}
            direction={direction}
            onSort={onSort}
          />
        </tr>
      </thead>
    </table>,
  )
  return onSort
}

const sortable: DataTableColumn<Row> = {
  id: 'name',
  label: 'Имя',
  cell: () => null,
  sortValue: () => '',
}
const plain: DataTableColumn<Row> = { id: 'id', label: 'ID', cell: () => null }

describe('DataTableColumnHeader', () => {
  it('для несортируемой колонки показывает текст без кнопки и без aria-sort', () => {
    renderHeader(plain)

    const header = screen.getByRole('columnheader', { name: 'ID' })
    expect(header).not.toHaveAttribute('aria-sort')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('для сортируемой колонки показывает кнопку и вызывает onSort с id', async () => {
    const onSort = renderHeader(sortable)

    await userEvent.click(screen.getByRole('button', { name: 'Имя' }))

    expect(onSort).toHaveBeenCalledWith('name')
  })

  it.each([
    [null, 'none'],
    ['asc', 'ascending'],
    ['desc', 'descending'],
  ] as const)('direction=%s даёт aria-sort=%s', (direction, expected) => {
    renderHeader(sortable, direction)

    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', expected)
  })

  it('иконка направления показывается только при активной сортировке', () => {
    const { unmount } = render(
      <table>
        <thead>
          <tr>
            <DataTableColumnHeader
              column={sortable}
              direction={null}
              onSort={vi.fn()}
            />
          </tr>
        </thead>
      </table>,
    )
    expect(document.querySelector('svg')).not.toBeInTheDocument()
    unmount()

    renderHeader(sortable, 'asc')
    expect(document.querySelector('svg')).toBeInTheDocument()
  })

  it('добавляет className колонки', () => {
    renderHeader({ ...plain, className: 'w-20' })

    expect(screen.getByRole('columnheader')).toHaveClass('w-20')
  })
})
