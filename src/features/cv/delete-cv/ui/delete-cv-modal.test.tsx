import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { deleteCvAction } from '@/features/cv/delete-cv/api/delete-cv-action'
import { DeleteCvModal } from '@/features/cv/delete-cv/ui/delete-cv-modal'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'en' }),
}))

vi.mock('@/features/cv/delete-cv/api/delete-cv-action', () => ({
  deleteCvAction: vi.fn(),
}))

const remove = vi.mocked(deleteCvAction)

function renderModal(onClose = vi.fn()) {
  render(<DeleteCvModal cvId="cv-1" cvName="Мой CV" onClose={onClose} />)
  return onClose
}

describe('DeleteCvModal', () => {
  beforeEach(() => {
    remove.mockResolvedValue({})
  })

  it('показывает заголовок и сообщение с названием резюме', () => {
    renderModal()

    expect(screen.getByRole('heading', { name: 'deleteCv.title' })).toBeInTheDocument()
    expect(screen.getByText('deleteCv.message {"name":"Мой CV"}')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('подтверждение вызывает deleteCvAction(lng, cvId) и закрывает модалку', async () => {
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'deleteCv.submit' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(remove).toHaveBeenCalledWith('en', 'cv-1')
  })

  it.each([
    ['forbidden', 'deleteCv.errorForbidden'],
    ['generic', 'deleteCv.errorGeneric'],
  ] as const)(
    'ошибка %s показывает сообщение и не закрывает модалку',
    async (error, key) => {
      remove.mockResolvedValue({ error })
      const onClose = renderModal()

      await userEvent.click(screen.getByRole('button', { name: 'deleteCv.submit' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(key)
      expect(onClose).not.toHaveBeenCalled()
    },
  )

  it('пока идёт удаление, кнопка подтверждения заблокирована', async () => {
    let finish: (value: { error?: 'generic' }) => void = () => {}
    remove.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'deleteCv.submit' }))
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'deleteCv.submit' })).toBeDisabled(),
    )

    await act(async () => finish({}))
  })

  it('отмена закрывает модалку без удаления', async () => {
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(remove).not.toHaveBeenCalled()
  })
})
