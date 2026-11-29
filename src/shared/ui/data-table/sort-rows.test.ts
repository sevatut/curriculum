import { nextSort, sortRows } from '@/shared/ui/data-table/sort-rows'
import type { DataTableColumn } from '@/shared/ui/data-table/types'

type Row = { id: string; name: string }

const columns: DataTableColumn<Row>[] = [
  { id: 'name', label: 'Имя', cell: (row) => row.name, sortValue: (row) => row.name },
  { id: 'plain', label: 'Без сортировки', cell: (row) => row.id },
]

const rows: Row[] = [
  { id: '1', name: 'Борис' },
  { id: '2', name: 'Анна' },
  { id: '3', name: 'владимир' },
]

describe('nextSort', () => {
  it('для новой колонки начинает с asc', () => {
    expect(nextSort(null, 'name')).toEqual({ id: 'name', direction: 'asc' })
    expect(nextSort({ id: 'other', direction: 'desc' }, 'name')).toEqual({
      id: 'name',
      direction: 'asc',
    })
  })

  it('для той же колонки переключает asc ↔ desc', () => {
    expect(nextSort({ id: 'name', direction: 'asc' }, 'name').direction).toBe('desc')
    expect(nextSort({ id: 'name', direction: 'desc' }, 'name').direction).toBe('asc')
  })
})

describe('sortRows', () => {
  it('без сортировки возвращает исходный массив', () => {
    expect(sortRows(rows, columns, null, 'ru')).toBe(rows)
  })

  it('сортирует по возрастанию без учёта регистра', () => {
    const sorted = sortRows(rows, columns, { id: 'name', direction: 'asc' }, 'ru')

    expect(sorted.map((row) => row.name)).toEqual(['Анна', 'Борис', 'владимир'])
  })

  it('сортирует по убыванию', () => {
    const sorted = sortRows(rows, columns, { id: 'name', direction: 'desc' }, 'ru')

    expect(sorted.map((row) => row.name)).toEqual(['владимир', 'Борис', 'Анна'])
  })

  it('не мутирует исходный массив', () => {
    const copy = [...rows]
    sortRows(rows, columns, { id: 'name', direction: 'asc' }, 'ru')

    expect(rows).toEqual(copy)
  })

  it('возвращает исходные строки, если у колонки нет sortValue или колонка не найдена', () => {
    expect(sortRows(rows, columns, { id: 'plain', direction: 'asc' }, 'ru')).toBe(rows)
    expect(sortRows(rows, columns, { id: 'missing', direction: 'asc' }, 'ru')).toBe(
      rows,
    )
  })
})
