import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { CvTableRow } from '@/widgets/cv-table/model/cv-table-row'
import { CvRowMenu } from '@/widgets/cv-table/ui/cv-row-menu'

vi.mock('@/features/cv/update-cv', () => ({
  UpdateCvModal: ({ cv, onClose }: { cv: { id: string }; onClose: () => void }) => (
    <div role="dialog">
      редактирование {cv.id}
      <button onClick={onClose}>закрыть</button>
    </div>
  ),
}))

vi.mock('@/features/cv/delete-cv', () => ({
  DeleteCvModal: ({
    cvId,
    cvName,
    onClose,
  }: {
    cvId: string
    cvName: string
    onClose: () => void
  }) => (
    <div role="dialog">
      удаление {cvId} {cvName}
      <button onClick={onClose}>закрыть</button>
    </div>
  ),
}))

const row: CvTableRow = {
  id: 'cv1',
  name: 'Мой CV',
  education: 'МГУ',
  employee: 'a@b.co',
  description: 'Описание',
  userId: 'u1',
}

async function openMenu() {
  await userEvent.click(screen.getByRole('button', { name: 'menu.label' }))
  await screen.findByRole('menu')
}

describe('CvRowMenu', () => {
  it('показывает кнопку меню и не показывает диалоги', () => {
    render(<CvRowMenu row={row} />)

    expect(screen.getByRole('button', { name: 'menu.label' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('меню содержит пункты редактирования и удаления', async () => {
    render(<CvRowMenu row={row} />)

    await openMenu()

    expect(screen.getByRole('menuitem', { name: 'menu.update' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'menu.delete' })).toBeInTheDocument()
  })

  it('«Редактировать» открывает модалку редактирования с данными строки', async () => {
    render(<CvRowMenu row={row} />)

    await openMenu()
    await userEvent.click(screen.getByRole('menuitem', { name: 'menu.update' }))

    expect(await screen.findByRole('dialog')).toHaveTextContent('редактирование cv1')
  })

  it('«Удалить» открывает модалку удаления с id и названием', async () => {
    render(<CvRowMenu row={row} />)

    await openMenu()
    await userEvent.click(screen.getByRole('menuitem', { name: 'menu.delete' }))

    expect(await screen.findByRole('dialog')).toHaveTextContent('удаление cv1 Мой CV')
  })

  it('закрытие модалки возвращает состояние без диалогов', async () => {
    render(<CvRowMenu row={row} />)

    await openMenu()
    await userEvent.click(screen.getByRole('menuitem', { name: 'menu.update' }))
    await userEvent.click(await screen.findByRole('button', { name: 'закрыть' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
