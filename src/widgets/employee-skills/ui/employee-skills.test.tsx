import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { deleteEmployeeSkills } from '@/widgets/employee-skills/api/delete-employee-skills'
import { EmployeeSkills } from '@/widgets/employee-skills'

vi.mock('@/widgets/employee-skills/api/delete-employee-skills', () => ({
  deleteEmployeeSkills: vi.fn(),
}))

vi.mock('@/widgets/employee-skills/ui/add-skill-modal', () => ({
  AddSkillModal: (props: { available: { name: string }[]; onClose: () => void }) => (
    <div data-testid="adding">
      доступно: {props.available.map((skill) => skill.name).join(', ')}
      <button onClick={props.onClose}>закрыть добавление</button>
    </div>
  ),
}))

vi.mock('@/widgets/employee-skills/ui/update-skill-modal', () => ({
  UpdateSkillModal: (props: { skill: { name: string }; onClose: () => void }) => (
    <div data-testid="editing">
      редактируется {props.skill.name}
      <button onClick={props.onClose}>закрыть редактирование</button>
    </div>
  ),
}))

const remove = vi.mocked(deleteEmployeeSkills)

const categories = [
  { id: 'c1', name: 'Frontend', order: 1 },
  { id: 'c2', name: 'Backend', order: 2 },
]
const skills = [
  { id: 's1', name: 'React', categoryId: 'c1', mastery: 'Expert' as const },
  { id: 's2', name: 'Node', categoryId: 'c2', mastery: 'Master' as const },
]
const catalog = [
  { id: 'k1', name: 'React', category: { id: 'c1', name: 'Frontend' } },
  { id: 'k2', name: 'Node', category: { id: 'c2', name: 'Backend' } },
  { id: 'k3', name: 'Vue', category: { id: 'c1', name: 'Frontend' } },
]

function renderWidget(
  props: Partial<React.ComponentProps<typeof EmployeeSkills>> = {},
) {
  return render(
    <EmployeeSkills
      lng="en"
      userId="u1"
      skills={skills}
      categories={categories}
      catalog={catalog}
      editable
      {...props}
    />,
  )
}

const skillButton = (name: string) =>
  screen.getByRole('button', { name: new RegExp(`^${name} —`) })

describe('EmployeeSkills', () => {
  beforeEach(() => {
    remove.mockResolvedValue({})
  })

  describe('просмотр', () => {
    it('показывает навыки, сгруппированные по категориям', () => {
      renderWidget()

      expect(
        screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
      ).toEqual(['Frontend', 'Backend'])
    })

    it('без навыков не показывает групп', () => {
      renderWidget({ skills: [] })

      expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    })

    it('в режиме только чтения нет кнопок', () => {
      renderWidget({ editable: false })

      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })
  })

  describe('редактирование', () => {
    it('клик по навыку открывает редактирование, закрытие скрывает его', async () => {
      renderWidget()

      await userEvent.click(skillButton('Node'))
      expect(screen.getByTestId('editing')).toHaveTextContent('редактируется Node')

      await userEvent.click(
        screen.getByRole('button', { name: 'закрыть редактирование' }),
      )
      expect(screen.queryByTestId('editing')).not.toBeInTheDocument()
    })
  })

  describe('добавление', () => {
    it('«Добавить» открывает диалог только с доступными навыками', async () => {
      renderWidget()

      await userEvent.click(screen.getByRole('button', { name: 'skills.add' }))

      expect(screen.getByTestId('adding')).toHaveTextContent('доступно: Vue')
    })

    it('закрытие диалога скрывает его', async () => {
      renderWidget()

      await userEvent.click(screen.getByRole('button', { name: 'skills.add' }))
      await userEvent.click(screen.getByRole('button', { name: 'закрыть добавление' }))

      expect(screen.queryByTestId('adding')).not.toBeInTheDocument()
    })

    it('если весь каталог уже добавлен, «Добавить» заблокировано', () => {
      renderWidget({ catalog: catalog.slice(0, 2) })

      expect(screen.getByRole('button', { name: 'skills.add' })).toBeDisabled()
    })

    it('без навыков «Удалить» заблокировано', () => {
      renderWidget({ skills: [] })

      expect(screen.getByRole('button', { name: 'skills.remove' })).toBeDisabled()
    })
  })

  describe('удаление', () => {
    const startRemoving = () =>
      userEvent.click(screen.getByRole('button', { name: 'skills.remove' }))
    const deleteButton = () => screen.getByRole('button', { name: /skills\.delete/ })

    it('входит в режим выбора: навыки — переключатели, «Удалить» заблокировано', async () => {
      renderWidget()

      await startRemoving()

      expect(skillButton('React')).toHaveAttribute('aria-pressed', 'false')
      expect(deleteButton()).toBeDisabled()
    })

    it('выбор навыков включает кнопку со счётчиком, повторный клик снимает выбор', async () => {
      renderWidget()
      await startRemoving()

      await userEvent.click(skillButton('React'))
      await userEvent.click(skillButton('Node'))
      expect(deleteButton()).toHaveTextContent('2')

      await userEvent.click(skillButton('React'))
      expect(deleteButton()).toHaveTextContent('1')
    })

    it('удаление вызывает deleteEmployeeSkills с выбранными названиями и выходит из режима', async () => {
      renderWidget()
      await startRemoving()

      await userEvent.click(skillButton('React'))
      await userEvent.click(skillButton('Node'))
      await userEvent.click(deleteButton())

      await vi.waitFor(() =>
        expect(screen.getByRole('button', { name: 'skills.add' })).toBeInTheDocument(),
      )
      expect(remove).toHaveBeenCalledWith('en', 'u1', ['React', 'Node'])
    })

    it('ошибка сервера показывается, режим выбора сохраняется', async () => {
      remove.mockResolvedValue({ error: 'forbidden' })
      renderWidget()
      await startRemoving()

      await userEvent.click(skillButton('React'))
      await userEvent.click(deleteButton())

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'skills.errorForbidden',
      )
      expect(skillButton('React')).toHaveAttribute('aria-pressed', 'true')
    })

    it('отмена сбрасывает выбор и ошибку', async () => {
      remove.mockResolvedValue({ error: 'generic' })
      renderWidget()
      await startRemoving()
      await userEvent.click(skillButton('React'))
      await userEvent.click(deleteButton())
      await screen.findByRole('alert')

      await userEvent.click(screen.getByRole('button', { name: 'skills.cancel' }))

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      await startRemoving()
      expect(skillButton('React')).toHaveAttribute('aria-pressed', 'false')
    })

    it('пока идёт удаление, кнопки заблокированы', async () => {
      let finish: (value: { error?: never }) => void = () => {}
      remove.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
      renderWidget()
      await startRemoving()

      await userEvent.click(skillButton('React'))
      await userEvent.click(deleteButton())
      await vi.waitFor(() =>
        expect(screen.getByRole('button', { name: 'skills.cancel' })).toBeDisabled(),
      )

      await act(async () => finish({}))
    })
  })
})
