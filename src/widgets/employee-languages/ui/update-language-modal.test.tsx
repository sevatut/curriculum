import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { updateEmployeeLanguage } from '@/widgets/employee-languages/api/update-employee-language'
import { UpdateLanguageModal } from '@/widgets/employee-languages/ui/update-language-modal'

vi.mock('@/widgets/employee-languages/api/update-employee-language', () => ({
  updateEmployeeLanguage: vi.fn(),
}))

const update = vi.mocked(updateEmployeeLanguage)
const language = { id: 'l1', name: 'English', proficiency: 'B2' as const }

function renderModal(onClose = vi.fn()) {
  render(
    <UpdateLanguageModal lng="ru" userId="u1" language={language} onClose={onClose} />,
  )
  return onClose
}

const confirmButton = () =>
  screen.getByRole('button', { name: 'languages.modal.confirm' })

async function chooseLevel(level: string) {
  await userEvent.click(screen.getByRole('button', { name: 'languages.modal.level' }))
  await userEvent.click(
    screen.getByRole('option', { name: `languages.levels.${level}` }),
  )
}

describe('UpdateLanguageModal', () => {
  beforeEach(() => {
    update.mockResolvedValue({})
  })

  it('показывает заголовок, заблокированный язык и текущий уровень', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'languages.modal.updateTitle' }),
    ).toBeInTheDocument()
    const languageSelect = screen.getByRole('button', {
      name: 'languages.modal.language',
    })
    expect(languageSelect).toBeDisabled()
    expect(languageSelect).toHaveTextContent('English')
    expect(
      screen.getByRole('button', { name: 'languages.modal.level' }),
    ).toHaveTextContent('languages.levels.B2')
  })

  it('пока уровень не изменён, подтверждение заблокировано', () => {
    renderModal()

    expect(confirmButton()).toBeDisabled()
  })

  it('смена уровня разблокирует кнопку, возврат — снова блокирует', async () => {
    renderModal()

    await chooseLevel('C1')
    expect(confirmButton()).toBeEnabled()

    await chooseLevel('B2')
    expect(confirmButton()).toBeDisabled()
  })

  it('подтверждение вызывает updateEmployeeLanguage с новым уровнем и закрывает модалку', async () => {
    const onClose = renderModal()

    await chooseLevel('C1')
    await userEvent.click(confirmButton())

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(update).toHaveBeenCalledWith('ru', 'u1', {
      name: 'English',
      proficiency: 'C1',
    })
  })

  it('ошибка показывается, модалка остаётся открытой, смена уровня очищает ошибку', async () => {
    update.mockResolvedValue({ error: 'forbidden' })
    const onClose = renderModal()

    await chooseLevel('C1')
    await userEvent.click(confirmButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'languages.errorForbidden',
    )
    expect(onClose).not.toHaveBeenCalled()

    await chooseLevel('C2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('пока идёт запрос, кнопка заблокирована', async () => {
    let finish: (value: { error?: never }) => void = () => {}
    update.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderModal()

    await chooseLevel('C1')
    await userEvent.click(confirmButton())
    await vi.waitFor(() => expect(confirmButton()).toBeDisabled())

    await act(async () => finish({}))
  })

  it('отмена вызывает onClose без запроса', async () => {
    const onClose = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(update).not.toHaveBeenCalled()
  })
})
