import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { addEmployeeLanguage } from '@/widgets/employee-languages/api/add-employee-language'
import { AddLanguageModal } from '@/widgets/employee-languages/ui/add-language-modal'

vi.mock('@/widgets/employee-languages/api/add-employee-language', () => ({
  addEmployeeLanguage: vi.fn(),
}))

const add = vi.mocked(addEmployeeLanguage)
const available = [
  { id: 'de', name: 'German', native_name: 'Deutsch', iso2: 'de' },
  { id: 'fr', name: 'French', native_name: 'Français', iso2: 'fr' },
]

function renderModal(onClose = vi.fn()) {
  render(
    <AddLanguageModal lng="en" userId="u1" available={available} onClose={onClose} />,
  )
  return onClose
}

const confirmButton = () =>
  screen.getByRole('button', { name: 'languages.modal.confirm' })

async function chooseLanguage(name: string) {
  await userEvent.click(
    screen.getByRole('button', { name: 'languages.modal.language' }),
  )
  await userEvent.click(screen.getByRole('option', { name: name }))
}

describe('AddLanguageModal', () => {
  beforeEach(() => {
    add.mockResolvedValue({})
  })

  it('показывает заголовок, селекты языка и уровня', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'languages.modal.title' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'languages.modal.language' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'languages.modal.level' }),
    ).toHaveTextContent('languages.levels.A1')
  })

  it('кнопка подтверждения заблокирована, пока язык не выбран', () => {
    renderModal()

    expect(confirmButton()).toBeDisabled()
  })

  it('в списке языков только доступные, без пустого варианта', async () => {
    renderModal()

    await userEvent.click(
      screen.getByRole('button', { name: 'languages.modal.language' }),
    )

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'German',
      'French',
    ])
  })

  it('список уровней содержит все 7 уровней', async () => {
    renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'languages.modal.level' }))

    expect(screen.getAllByRole('option')).toHaveLength(7)
  })

  it('после выбора языка кнопка подтверждения разблокируется', async () => {
    renderModal()

    await chooseLanguage('German')

    expect(confirmButton()).toBeEnabled()
  })

  it('подтверждение вызывает addEmployeeLanguage с названием и уровнем и закрывает модалку', async () => {
    const onClose = renderModal()

    await chooseLanguage('French')
    await userEvent.click(screen.getByRole('button', { name: 'languages.modal.level' }))
    await userEvent.click(screen.getByRole('option', { name: 'languages.levels.C1' }))
    await userEvent.click(confirmButton())

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    const [lng, userId, state, formData] = add.mock.calls[0]
    expect(lng).toBe('en')
    expect(userId).toBe('u1')
    expect(state).toEqual({})
    expect(Object.fromEntries(formData.entries())).toEqual({
      name: 'French',
      proficiency: 'C1',
    })
  })

  it('уровень по умолчанию — A1', async () => {
    renderModal()

    await chooseLanguage('German')
    await userEvent.click(confirmButton())

    await vi.waitFor(() => expect(add).toHaveBeenCalledTimes(1))
    expect(add.mock.calls[0][3].get('proficiency')).toBe('A1')
  })

  it('ошибка сервера показывается, модалка остаётся открытой', async () => {
    add.mockResolvedValue({ error: 'duplicate' })
    const onClose = renderModal()

    await chooseLanguage('German')
    await userEvent.click(confirmButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'languages.errorDuplicate',
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('смена языка или уровня очищает ошибку', async () => {
    add.mockResolvedValue({ error: 'generic' })
    renderModal()

    await chooseLanguage('German')
    await userEvent.click(confirmButton())
    await screen.findByRole('alert')

    await chooseLanguage('French')

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('пока идёт запрос, кнопка подтверждения заблокирована', async () => {
    let finish: (value: { error?: never }) => void = () => {}
    add.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderModal()

    await chooseLanguage('German')
    await userEvent.click(confirmButton())
    await vi.waitFor(() => expect(confirmButton()).toBeDisabled())

    await act(async () => finish({}))
  })

  it('отмена вызывает onClose без запроса', async () => {
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(add).not.toHaveBeenCalled()
  })
})
