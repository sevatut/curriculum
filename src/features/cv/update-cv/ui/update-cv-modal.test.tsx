import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { updateCvAction } from '@/features/cv/update-cv/api/update-cv-action'
import { UpdateCvModal } from '@/features/cv/update-cv/ui/update-cv-modal'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'en' }),
}))

vi.mock('@/features/cv/update-cv/api/update-cv-action', () => ({
  updateCvAction: vi.fn(),
}))

const update = vi.mocked(updateCvAction)
const cv = { id: 'cv-1', name: 'Старое имя', education: 'МГУ', description: 'Описание' }

describe('UpdateCvModal', () => {
  beforeEach(() => {
    update.mockResolvedValue({})
  })

  it('показывает заголовок и текущие значения резюме', () => {
    render(<UpdateCvModal cv={cv} onClose={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'updateCv.title' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'column.name' })).toHaveValue(
      'Старое имя',
    )
    expect(screen.getByRole('textbox', { name: 'column.education' })).toHaveValue('МГУ')
    expect(screen.getByRole('textbox', { name: 'cvForm.description' })).toHaveValue(
      'Описание',
    )
  })

  it('сохраняет изменения через updateCvAction(lng, cvId, …) и закрывается', async () => {
    const onClose = vi.fn()
    render(<UpdateCvModal cv={cv} onClose={onClose} />)

    const name = screen.getByRole('textbox', { name: 'column.name' })
    await userEvent.clear(name)
    await userEvent.type(name, 'Новое имя')
    await userEvent.click(screen.getByRole('button', { name: 'updateCv.submit' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    const [lng, cvId, , formData] = update.mock.calls[0]
    expect(lng).toBe('en')
    expect(cvId).toBe('cv-1')
    expect(formData.get('name')).toBe('Новое имя')
    expect(formData.get('education')).toBe('МГУ')
  })
})
