import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { updateEmployeeSkill } from '@/widgets/employee-skills/api/update-employee-skill'
import { UpdateSkillModal } from '@/widgets/employee-skills/ui/update-skill-modal'

vi.mock('@/widgets/employee-skills/api/update-employee-skill', () => ({
  updateEmployeeSkill: vi.fn(),
}))

const update = vi.mocked(updateEmployeeSkill)
const skill = {
  id: 's1',
  name: 'React',
  categoryId: 'c1',
  mastery: 'Competent' as const,
}

function renderModal(onClose = vi.fn()) {
  render(<UpdateSkillModal lng="ru" userId="u1" skill={skill} onClose={onClose} />)
  return onClose
}

const confirmButton = () => screen.getByRole('button', { name: 'skills.modal.confirm' })

async function chooseLevel(level: string) {
  await userEvent.click(screen.getByRole('button', { name: 'skills.modal.level' }))
  await userEvent.click(screen.getByRole('option', { name: `skills.levels.${level}` }))
}

describe('UpdateSkillModal', () => {
  beforeEach(() => {
    update.mockResolvedValue({})
  })

  it('показывает заголовок, заблокированный навык и текущий уровень', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'skills.modal.updateTitle' }),
    ).toBeInTheDocument()
    const skillSelect = screen.getByRole('button', { name: 'skills.modal.skill' })
    expect(skillSelect).toBeDisabled()
    expect(skillSelect).toHaveTextContent('React')
    expect(
      screen.getByRole('button', { name: 'skills.modal.level' }),
    ).toHaveTextContent('skills.levels.Competent')
  })

  it('пока уровень не изменён, подтверждение заблокировано', () => {
    renderModal()

    expect(confirmButton()).toBeDisabled()
  })

  it('смена уровня разблокирует кнопку, возврат — снова блокирует', async () => {
    renderModal()

    await chooseLevel('Master')
    expect(confirmButton()).toBeEnabled()

    await chooseLevel('Competent')
    expect(confirmButton()).toBeDisabled()
  })

  it('подтверждение отправляет навык с новым уровнем и закрывает модалку', async () => {
    const onClose = renderModal()

    await chooseLevel('Master')
    await userEvent.click(confirmButton())

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(update).toHaveBeenCalledWith('ru', 'u1', {
      name: 'React',
      categoryId: 'c1',
      mastery: 'Master',
    })
  })

  it('ошибка показывается, модалка остаётся открытой, смена уровня очищает ошибку', async () => {
    update.mockResolvedValue({ error: 'forbidden' })
    const onClose = renderModal()

    await chooseLevel('Master')
    await userEvent.click(confirmButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('skills.errorForbidden')
    expect(onClose).not.toHaveBeenCalled()

    await chooseLevel('Expert')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('пока идёт запрос, кнопка заблокирована', async () => {
    let finish: (value: { error?: never }) => void = () => {}
    update.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderModal()

    await chooseLevel('Master')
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
