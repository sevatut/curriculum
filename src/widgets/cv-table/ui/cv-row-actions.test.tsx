import { render, screen } from '@testing-library/react'

import type { CvTableRow } from '@/widgets/cv-table/model/cv-table-row'
import { CvRowActions } from '@/widgets/cv-table/ui/cv-row-actions'

vi.mock('@/widgets/cv-table/ui/cv-row-menu', () => ({
  CvRowMenu: ({ row }: { row: CvTableRow }) => <button>меню {row.id}</button>,
}))

const row: CvTableRow = {
  id: 'cv1',
  name: 'CV',
  education: '',
  employee: '',
  description: '',
  userId: 'owner',
}

describe('CvRowActions', () => {
  it('админ видит меню для любой строки', () => {
    render(<CvRowActions row={row} actor={{ id: 'admin', role: 'Admin' }} />)

    expect(screen.getByRole('button', { name: 'меню cv1' })).toBeInTheDocument()
  })

  it('владелец видит меню для своего резюме', () => {
    render(<CvRowActions row={row} actor={{ id: 'owner', role: 'Employee' }} />)

    expect(screen.getByRole('button', { name: 'меню cv1' })).toBeInTheDocument()
  })

  it('другой сотрудник не видит меню', () => {
    const { container } = render(
      <CvRowActions row={row} actor={{ id: 'other', role: 'Employee' }} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('неавторизованный пользователь не видит меню', () => {
    const { container } = render(<CvRowActions row={row} actor={null} />)

    expect(container).toBeEmptyDOMElement()
  })
})
