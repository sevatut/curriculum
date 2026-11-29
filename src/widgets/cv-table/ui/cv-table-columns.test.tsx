import { render } from '@testing-library/react'

import type { CvTableRow } from '@/widgets/cv-table/model/cv-table-row'
import { getCvTableColumns } from '@/widgets/cv-table/ui/cv-table-columns'

const labels = { name: 'Название', education: 'Образование', employee: 'Сотрудник' }
const row: CvTableRow = {
  id: '1',
  name: 'Frontend',
  education: 'МГУ',
  employee: 'a@b.co',
  description: 'Описание',
  userId: 'u1',
}

describe('getCvTableColumns', () => {
  const columns = getCvTableColumns(labels)

  it('возвращает три колонки с подписями', () => {
    expect(columns.map((column) => [column.id, column.label])).toEqual([
      ['name', 'Название'],
      ['education', 'Образование'],
      ['employee', 'Сотрудник'],
    ])
  })

  it('ячейки показывают значения строки', () => {
    expect(columns.map((column) => column.cell(row))).toEqual([
      'Frontend',
      'МГУ',
      'a@b.co',
    ])
  })

  it('все колонки сортируются по своему полю', () => {
    expect(columns.map((column) => column.sortValue?.(row))).toEqual([
      'Frontend',
      'МГУ',
      'a@b.co',
    ])
  })

  it('колонка образования скрывается на узких экранах', () => {
    expect(columns[1].className).toContain('max-[1100px]:hidden')
  })

  it('ячейки можно отрендерить', () => {
    const { container } = render(<>{columns[0].cell(row)}</>)

    expect(container).toHaveTextContent('Frontend')
  })
})
