import type { EmployeeTableRow } from '@/widgets/employee-table/model/employee-table-row'
import { filterEmployeeTableRows } from '@/widgets/employee-table/model/filter-employee-table-rows'

const row = (id: string, firstName: string, lastName: string): EmployeeTableRow => ({
  id,
  avatar: '',
  displayName: `${firstName} ${lastName}`,
  firstName,
  lastName,
  email: `${id}@b.co`,
  role: 'Employee',
  departmentId: '',
  department: 'Разработка',
  positionId: '',
  position: 'Инженер',
})

const rows = [
  row('1', 'Анна', 'Иванова'),
  row('2', 'Борис', 'Петров'),
  row('3', 'Анна', 'Сидорова'),
]
const ids = (result: readonly EmployeeTableRow[]) => result.map((item) => item.id)

describe('filterEmployeeTableRows', () => {
  it('пустой запрос и запрос из пробелов возвращают все строки', () => {
    expect(filterEmployeeTableRows(rows, '', 'ru')).toBe(rows)
    expect(filterEmployeeTableRows(rows, '   ', 'ru')).toBe(rows)
  })

  it('ищет по имени без учёта регистра', () => {
    expect(ids(filterEmployeeTableRows(rows, 'АННА', 'ru'))).toEqual(['1', '3'])
  })

  it('ищет по фамилии', () => {
    expect(ids(filterEmployeeTableRows(rows, 'петр', 'ru'))).toEqual(['2'])
  })

  it('ищет по полному имени «имя фамилия»', () => {
    expect(ids(filterEmployeeTableRows(rows, 'анна сидорова', 'ru'))).toEqual(['3'])
  })

  it('схлопывает лишние пробелы в запросе', () => {
    expect(ids(filterEmployeeTableRows(rows, '  анна    иванова  ', 'ru'))).toEqual([
      '1',
    ])
  })

  it('не ищет по email, отделу и должности', () => {
    expect(filterEmployeeTableRows(rows, '1@b.co', 'ru')).toEqual([])
    expect(filterEmployeeTableRows(rows, 'разработка', 'ru')).toEqual([])
    expect(filterEmployeeTableRows(rows, 'инженер', 'ru')).toEqual([])
  })

  it('корректно работает со строками, где нет фамилии', () => {
    const data = [row('1', 'Анна', '')]

    expect(ids(filterEmployeeTableRows(data, 'анна', 'ru'))).toEqual(['1'])
  })

  it('если ничего не найдено, возвращает пустой список', () => {
    expect(filterEmployeeTableRows(rows, 'zzz', 'en')).toEqual([])
  })
})
