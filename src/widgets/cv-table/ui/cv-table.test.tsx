import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { CvTableRow } from '@/widgets/cv-table/model/cv-table-row'
import { CvTable } from '@/widgets/cv-table/ui/cv-table'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'ru' }),
}))

vi.mock('@/widgets/cv-table/ui/cv-row-actions', () => ({
  CvRowActions: ({ row, actor }: { row: CvTableRow; actor: { id: string } | null }) => (
    <span>
      действия {row.id} для {actor?.id ?? 'гостя'}
    </span>
  ),
}))

const rows: CvTableRow[] = [
  {
    id: 'cv2',
    name: 'Backend',
    education: 'МФТИ',
    employee: 'b@b.co',
    description: 'Node.js',
    userId: 'u2',
  },
  {
    id: 'cv1',
    name: 'Frontend',
    education: 'МГУ',
    employee: 'a@b.co',
    description: 'React',
    userId: 'u1',
  },
]

describe('CvTable', () => {
  it('рендерит таблицу с подписью и заголовками колонок', () => {
    render(<CvTable rows={rows} actor={null} />)

    expect(screen.getByRole('table', { name: 'nav.cvs' })).toBeInTheDocument()
    ;['column.name', 'column.education', 'column.employee'].forEach((label) => {
      expect(screen.getByRole('columnheader', { name: label })).toBeInTheDocument()
    })
    expect(screen.getByRole('columnheader', { name: 'actions' })).toBeInTheDocument()
  })

  it('показывает данные резюме и описание отдельной строкой', () => {
    render(<CvTable rows={rows} actor={null} />)

    expect(screen.getByText('Frontend', { selector: 'div' })).toBeInTheDocument()
    expect(screen.getByText('МГУ')).toBeInTheDocument()
    expect(screen.getByText('a@b.co')).toBeInTheDocument()
    expect(screen.getByText('React')).toBeInTheDocument()
  })

  it('каждая строка — ссылка на страницу деталей с учётом языка', () => {
    render(<CvTable rows={rows} actor={null} />)

    expect(screen.getByRole('link', { name: 'Frontend' })).toHaveAttribute(
      'href',
      '/ru/cvs/cv1/details',
    )
    expect(screen.getByRole('link', { name: 'Backend' })).toHaveAttribute(
      'href',
      '/ru/cvs/cv2/details',
    )
  })

  it('без строк показывает подпись empty', () => {
    render(<CvTable rows={[]} actor={null} />)

    expect(screen.getByText('empty')).toBeInTheDocument()
  })

  it('передаёт actor в действия строки', () => {
    render(<CvTable rows={rows} actor={{ id: 'admin', role: 'Admin' }} />)

    expect(screen.getByText('действия cv1 для admin')).toBeInTheDocument()
    expect(screen.getByText('действия cv2 для admin')).toBeInTheDocument()
  })

  it('сортировка по названию переставляет строки', async () => {
    render(<CvTable rows={rows} actor={null} />)
    const names = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .filter((row) => within(row).queryAllByRole('cell').length > 1)
        .map(
          (row) =>
            within(row).getAllByRole('cell')[0].querySelector('div')?.textContent,
        )

    expect(names()).toEqual(['Backend', 'Frontend'])

    await userEvent.click(screen.getByRole('button', { name: 'column.name' }))
    await userEvent.click(screen.getByRole('button', { name: 'column.name' }))

    expect(names()).toEqual(['Frontend', 'Backend'])
  })

  it('применяет className', () => {
    render(<CvTable rows={rows} actor={null} className="extra" />)

    expect(screen.getByRole('table')).toHaveClass('extra')
  })
})
