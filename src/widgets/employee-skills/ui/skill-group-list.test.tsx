import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { SkillGroup } from '@/widgets/employee-skills/model/skill-groups'
import { SkillGroupList } from '@/widgets/employee-skills/ui/skill-group-list'

const groups: SkillGroup[] = [
  {
    id: 'c1',
    name: 'Frontend',
    skills: [
      { id: 's1', name: 'React', categoryId: 'c1', mastery: 'Expert' },
      { id: 's2', name: 'Vue', categoryId: 'c1', mastery: 'Novice' },
    ],
  },
  {
    id: 'c2',
    name: 'Backend',
    skills: [{ id: 's3', name: 'Node', categoryId: 'c2', mastery: 'Master' }],
  },
]

function renderList(props: Partial<React.ComponentProps<typeof SkillGroupList>> = {}) {
  const onToggle = vi.fn()
  render(
    <SkillGroupList
      groups={groups}
      selectable={false}
      selected={[]}
      onToggle={onToggle}
      {...props}
    />,
  )
  return onToggle
}

describe('SkillGroupList', () => {
  it('показывает секции с заголовками категорий и навыками', () => {
    renderList()

    expect(
      screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent),
    ).toEqual(['Frontend', 'Backend'])
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByRole('group', { name: 'React — Expert' })).toBeInTheDocument()
  })

  it('навыки лежат внутри своей категории', () => {
    renderList()

    const backend = screen.getByRole('heading', { name: 'Backend' }).closest('section')!
    expect(
      within(backend).getByRole('group', { name: 'Node — Master' }),
    ).toBeInTheDocument()
    expect(
      within(backend).queryByRole('group', { name: 'React — Expert' }),
    ).not.toBeInTheDocument()
  })

  it('в режиме просмотра без onOpen кнопок нет', () => {
    renderList()

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('с onOpen навыки — кнопки открытия, клик передаёт навык', async () => {
    const onOpen = vi.fn()
    renderList({ onOpen })

    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toHaveAttribute('aria-haspopup', 'dialog')
    await userEvent.click(buttons[1])

    expect(onOpen).toHaveBeenCalledWith(groups[0].skills[1])
  })

  it('в режиме выбора навыки — переключатели с aria-pressed', () => {
    renderList({ selectable: true, selected: ['Vue'] })

    const buttons = screen.getAllByRole('button')
    expect(buttons.map((button) => button.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ])
  })

  it('клик в режиме выбора вызывает onToggle с названием навыка', async () => {
    const onToggle = renderList({ selectable: true })

    await userEvent.click(screen.getAllByRole('button')[2])

    expect(onToggle).toHaveBeenCalledWith('Node')
  })

  it('режим выбора приоритетнее onOpen', async () => {
    const onOpen = vi.fn()
    const onToggle = renderList({ selectable: true, onOpen })

    await userEvent.click(screen.getAllByRole('button')[0])

    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('пустой список групп ничего не рисует', () => {
    const { container } = render(
      <SkillGroupList
        groups={[]}
        selectable={false}
        selected={[]}
        onToggle={vi.fn()}
      />,
    )

    expect(container.querySelector('section')).not.toBeInTheDocument()
  })
})
