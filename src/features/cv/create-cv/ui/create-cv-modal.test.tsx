import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { createCvAction } from '@/features/cv/create-cv/api/create-cv-action'
import { CreateCvModal } from '@/features/cv/create-cv/ui/create-cv-modal'

vi.mock('next/navigation', () => ({
  useParams: () => ({ lng: 'ru' }),
}))

vi.mock('@/features/cv/create-cv/api/create-cv-action', () => ({
  createCvAction: vi.fn(),
}))

const create = vi.mocked(createCvAction)

describe('CreateCvModal', () => {
  beforeEach(() => {
    create.mockResolvedValue({})
  })

  it('показывает заголовок, кнопку и поля резюме', () => {
    render(<CreateCvModal onClose={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'createCv.title' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'createCv.submit' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'column.name' })).toBeInTheDocument()
  })

  it('отправляет введённые данные в createCvAction с языком из URL и закрывается', async () => {
    const onClose = vi.fn()
    render(<CreateCvModal onClose={onClose} />)

    await userEvent.type(
      screen.getByRole('textbox', { name: 'column.name' }),
      'Frontend CV',
    )
    await userEvent.type(
      screen.getByRole('textbox', { name: 'column.education' }),
      'МГУ',
    )
    await userEvent.click(screen.getByRole('button', { name: 'createCv.submit' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    const [lng, , formData] = create.mock.calls[0]
    expect(lng).toBe('ru')
    expect(formData.get('name')).toBe('Frontend CV')
    expect(formData.get('education')).toBe('МГУ')
  })

  it('не отправляет форму с пустым обязательным названием', async () => {
    render(<CreateCvModal onClose={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'createCv.submit' }))

    expect(create).not.toHaveBeenCalled()
  })

  it('показывает ошибку, если сервер её вернул', async () => {
    create.mockResolvedValue({ error: 'generic' })
    const onClose = vi.fn()
    render(<CreateCvModal onClose={onClose} />)

    await userEvent.type(screen.getByRole('textbox', { name: 'column.name' }), 'CV')
    await userEvent.click(screen.getByRole('button', { name: 'createCv.submit' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('cvForm.errorGeneric')
    expect(onClose).not.toHaveBeenCalled()
  })
})
