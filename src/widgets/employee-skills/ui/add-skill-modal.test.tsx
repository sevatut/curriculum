import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { addEmployeeSkill } from '@/widgets/employee-skills/api/add-employee-skill'
import { AddSkillModal } from '@/widgets/employee-skills/ui/add-skill-modal'

vi.mock('@/widgets/employee-skills/api/add-employee-skill', () => ({
  addEmployeeSkill: vi.fn(),
}))

const add = vi.mocked(addEmployeeSkill)
const available = [
  { id: 's1', name: 'React', category: { id: 'c1', name: 'Frontend' } },
  { id: 's2', name: 'Node', category: { id: 'c2', name: 'Backend' } },
]

function renderModal(onClose = vi.fn()) {
  render(<AddSkillModal lng="en" userId="u1" available={available} onClose={onClose} />)
  return onClose
}

const confirmButton = () => screen.getByRole('button', { name: 'skills.modal.confirm' })

async function chooseSkill(name: string) {
  await userEvent.click(screen.getByRole('button', { name: 'skills.modal.skill' }))
  await userEvent.click(screen.getByRole('option', { name }))
}

describe('AddSkillModal', () => {
  beforeEach(() => {
    add.mockResolvedValue({})
  })

  it('показывает заголовок, селект навыка и уровень по умолчанию Novice', () => {
    renderModal()

    expect(
      screen.getByRole('heading', { name: 'skills.modal.title' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'skills.modal.level' }),
    ).toHaveTextContent('skills.levels.Novice')
  })

  it('пока навык не выбран, подтверждение заблокировано', () => {
    renderModal()

    expect(confirmButton()).toBeDisabled()
  })

  it('в списке только доступные навыки, без пустого варианта', async () => {
    renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'skills.modal.skill' }))

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'React',
      'Node',
    ])
  })

  it('список уровней содержит 5 уровней', async () => {
    renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'skills.modal.level' }))

    expect(screen.getAllByRole('option')).toHaveLength(5)
  })

  it('после выбора навыка подтверждение доступно', async () => {
    renderModal()

    await chooseSkill('React')

    expect(confirmButton()).toBeEnabled()
  })

  it('подтверждение отправляет название, категорию и уровень и закрывает модалку', async () => {
    const onClose = renderModal()

    await chooseSkill('Node')
    await userEvent.click(screen.getByRole('button', { name: 'skills.modal.level' }))
    await userEvent.click(screen.getByRole('option', { name: 'skills.levels.Expert' }))
    await userEvent.click(confirmButton())

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    const [lng, userId, state, formData] = add.mock.calls[0]
    expect(lng).toBe('en')
    expect(userId).toBe('u1')
    expect(state).toEqual({})
    expect(Object.fromEntries(formData.entries())).toEqual({
      name: 'Node',
      categoryId: 'c2',
      mastery: 'Expert',
    })
  })

  it('уровень по умолчанию уходит как Novice', async () => {
    renderModal()

    await chooseSkill('React')
    await userEvent.click(confirmButton())

    await vi.waitFor(() => expect(add).toHaveBeenCalledTimes(1))
    expect(add.mock.calls[0][3].get('mastery')).toBe('Novice')
  })

  it('ошибка сервера показывается, модалка остаётся открытой', async () => {
    add.mockResolvedValue({ error: 'duplicate' })
    const onClose = renderModal()

    await chooseSkill('React')
    await userEvent.click(confirmButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('skills.errorDuplicate')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('смена навыка очищает ошибку', async () => {
    add.mockResolvedValue({ error: 'generic' })
    renderModal()

    await chooseSkill('React')
    await userEvent.click(confirmButton())
    await screen.findByRole('alert')

    await chooseSkill('Node')

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('пока идёт запрос, подтверждение заблокировано', async () => {
    let finish: (value: { error?: never }) => void = () => {}
    add.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderModal()

    await chooseSkill('React')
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
