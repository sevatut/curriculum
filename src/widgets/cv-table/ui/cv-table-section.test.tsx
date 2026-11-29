import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { CvTableRow } from '@/widgets/cv-table/model/cv-table-row'
import { CvTableSection } from '@/widgets/cv-table/ui/cv-table-section'

vi.mock('@/features/cv/create-cv', () => ({
  CreateCvButton: () => <button>создать резюме</button>,
}))

vi.mock('@/widgets/cv-table/ui/cv-table', () => ({
  CvTable: ({ rows }: { rows: readonly CvTableRow[] }) => (
    <ul aria-label="строки">
      {rows.map((row) => (
        <li key={row.id}>{row.name}</li>
      ))}
    </ul>
  ),
}))

const row = (id: string, name: string, description = ''): CvTableRow => ({
  id,
  name,
  description,
  education: '',
  employee: '',
  userId: 'u',
})
const rows = [row('1', 'Frontend', 'React'), row('2', 'Backend', 'Node.js')]

function names() {
  return screen.getAllByRole('listitem').map((item) => item.textContent)
}

describe('CvTableSection', () => {
  it('показывает поле поиска и все строки по умолчанию', () => {
    render(<CvTableSection rows={rows} actor={null} />)

    expect(screen.getByRole('searchbox', { name: 'search' })).toHaveValue('')
    expect(names()).toEqual(['Frontend', 'Backend'])
  })

  it('поиск фильтрует строки по названию', async () => {
    render(<CvTableSection rows={rows} actor={null} />)

    await userEvent.type(screen.getByRole('searchbox'), 'front')

    expect(names()).toEqual(['Frontend'])
  })

  it('поиск учитывает описание', async () => {
    render(<CvTableSection rows={rows} actor={null} />)

    await userEvent.type(screen.getByRole('searchbox'), 'node')

    expect(names()).toEqual(['Backend'])
  })

  it('очистка поиска возвращает все строки', async () => {
    render(<CvTableSection rows={rows} actor={null} />)
    const search = screen.getByRole('searchbox')

    await userEvent.type(search, 'front')
    await userEvent.clear(search)

    expect(names()).toEqual(['Frontend', 'Backend'])
  })

  it('кнопка создания показывается только авторизованному пользователю', () => {
    const { rerender } = render(<CvTableSection rows={rows} actor={null} />)
    expect(
      screen.queryByRole('button', { name: 'создать резюме' }),
    ).not.toBeInTheDocument()

    rerender(<CvTableSection rows={rows} actor={{ id: 'u', role: 'Employee' }} />)
    expect(screen.getByRole('button', { name: 'создать резюме' })).toBeInTheDocument()
  })
})
