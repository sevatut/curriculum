import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LanguageList } from '@/widgets/employee-languages/ui/language-list'

const languages = [
  { id: 'l1', name: 'English', proficiency: 'B2' as const },
  { id: 'l2', name: 'Russian', proficiency: 'Native' as const },
]

function renderList(props: Partial<React.ComponentProps<typeof LanguageList>> = {}) {
  const onToggle = vi.fn()
  render(
    <LanguageList
      languages={languages}
      selectable={false}
      selected={[]}
      onToggle={onToggle}
      {...props}
    />,
  )
  return onToggle
}

describe('LanguageList', () => {
  it('без языков показывает сообщение «пусто»', () => {
    renderList({ languages: [] })

    expect(screen.getByText('languages.empty')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('показывает все языки с переведёнными уровнями', () => {
    renderList()

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(
      screen.getByRole('group', { name: 'English — languages.levels.B2' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Russian — languages.levels.Native' }),
    ).toBeInTheDocument()
  })

  it('в режиме выбора отмечает выбранные языки', () => {
    renderList({ selectable: true, selected: ['Russian'] })

    const buttons = screen.getAllByRole('button')
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'false')
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true')
  })

  it('клик в режиме выбора вызывает onToggle', async () => {
    const onToggle = renderList({ selectable: true })

    await userEvent.click(screen.getAllByRole('button')[0])

    expect(onToggle).toHaveBeenCalledWith('English')
  })

  it('с onOpen клик открывает язык', async () => {
    const onOpen = vi.fn()
    renderList({ onOpen })

    await userEvent.click(screen.getAllByRole('button')[1])

    expect(onOpen).toHaveBeenCalledWith(languages[1])
  })
})
