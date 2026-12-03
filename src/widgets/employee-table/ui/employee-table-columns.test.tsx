import { render, screen } from '@testing-library/react'

import type { EmployeeTableRow } from '@/widgets/employee-table/model/employee-table-row'
import { getEmployeeTableColumns } from '@/widgets/employee-table/ui/employee-table-columns'

const labels = {
  firstName: 'Имя',
  lastName: 'Фамилия',
  email: 'Email',
  department: 'Отдел',
  position: 'Должность',
}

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

describe('getEmployeeTableColumns', () => {
  const columns = getEmployeeTableColumns(labels)

  it('возвращает колонки в нужном порядке с подписями', () => {
    expect(columns.map((column) => [column.id, column.label])).toEqual([
      ['avatar', ''],
      ['firstName', 'Имя'],
      ['lastName', 'Фамилия'],
      ['email', 'Email'],
      ['department', 'Отдел'],
      ['position', 'Должность'],
    ])
  })

  it('текстовые ячейки показывают значения строки', () => {
    expect(columns.slice(1).map((column) => column.cell(row))).toEqual([
      'Анна',
      'Иванова',
      'anna@example.com',
      'DEV',
      'Инженер',
    ])
  })

  it('все колонки, кроме аватара, сортируются', () => {
    expect(columns.map((column) => Boolean(column.sortValue))).toEqual([
      false,
      true,
      true,
      true,
      true,
      true,
    ])
    expect(columns[4].sortValue?.(row)).toBe('DEV')
  })

  it('ячейка аватара показывает инициал имени', () => {
    render(<>{columns[0].cell(row)}</>)

    expect(screen.getByText('А')).toBeInTheDocument()
  })

  it('если имени нет, инициал берётся из фамилии, затем из email', () => {
    const { unmount } = render(<>{columns[0].cell({ ...row, firstName: '' })}</>)
    expect(screen.getByText('И')).toBeInTheDocument()
    unmount()

    render(<>{columns[0].cell({ ...row, firstName: '', lastName: '' })}</>)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('ячейка аватара с картинкой показывает изображение', () => {
    const { container } = render(
      <>{columns[0].cell({ ...row, avatar: 'https://x.test/a.png' })}</>,
    )

    expect(container.querySelector('img')).toBeInTheDocument()
  })

  it('фамилия и email скрываются на узких экранах', () => {
    expect(columns[2].className).toContain('max-[1100px]:hidden')
    expect(columns[3].className).toContain('max-[1100px]:hidden')
  })
})
