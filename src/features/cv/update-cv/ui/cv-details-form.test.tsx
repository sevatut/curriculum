import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { updateCvAction } from '@/features/cv/update-cv/api/update-cv-action'
import { CvDetailsForm } from '@/features/cv/update-cv/ui/cv-details-form'

vi.mock('@/features/cv/update-cv/api/update-cv-action', () => ({
  updateCvAction: vi.fn(),
}))

const update = vi.mocked(updateCvAction)
const values = { name: 'CV', education: 'МГУ', description: 'Описание' }

function renderForm(editable = true) {
  return render(
    <CvDetailsForm lng="en" cvId="cv-1" editable={editable} values={values} />,
  )
}

describe('CvDetailsForm', () => {
  beforeEach(() => {
    update.mockImplementation(async () => ({ savedAt: Date.now() + 1 }))
  })

  it('подставляет значения в поля', () => {
    renderForm()

    expect(screen.getByRole('textbox', { name: 'column.name' })).toHaveValue('CV')
    expect(screen.getByRole('textbox', { name: 'column.education' })).toHaveValue('МГУ')
  })

  it('в режиме только чтения поля заблокированы, кнопки нет', () => {
    renderForm(false)

    screen.getAllByRole('textbox').forEach((field) => expect(field).toBeDisabled())
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('кнопка заблокирована, пока ничего не изменено', () => {
    renderForm()

    expect(screen.getByRole('button', { name: 'details.update' })).toBeDisabled()
  })

  it('изменение поля разблокирует кнопку', async () => {
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'column.name' }), '!')

    expect(screen.getByRole('button', { name: 'details.update' })).toBeEnabled()
  })

  it('возврат к исходному значению снова блокирует кнопку', async () => {
    renderForm()
    const name = screen.getByRole('textbox', { name: 'column.name' })

    await userEvent.type(name, '!')
    await userEvent.type(name, '{Backspace}')

    expect(screen.getByRole('button', { name: 'details.update' })).toBeDisabled()
  })

  it('отправка вызывает updateCvAction(lng, cvId, …) с данными формы', async () => {
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'column.name' }), '2')
    await userEvent.click(screen.getByRole('button', { name: 'details.update' }))

    await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(1))
    const [lng, cvId, , formData] = update.mock.calls[0]
    expect(lng).toBe('en')
    expect(cvId).toBe('cv-1')
    expect(formData.get('name')).toBe('CV2')
  })

  it('после успешного сохранения кнопка снова блокируется', async () => {
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'column.name' }), '2')
    await userEvent.click(screen.getByRole('button', { name: 'details.update' }))

    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'details.update' })).toBeDisabled(),
    )
  })

  it('показывает ошибку сохранения и оставляет кнопку доступной', async () => {
    update.mockResolvedValue({ error: 'forbidden' })
    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: 'column.name' }), '2')
    await userEvent.click(screen.getByRole('button', { name: 'details.update' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('cvForm.errorForbidden')
    expect(screen.getByRole('button', { name: 'details.update' })).toBeEnabled()
  })
})
