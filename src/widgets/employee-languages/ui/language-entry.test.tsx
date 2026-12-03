import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LanguageEntry } from '@/widgets/employee-languages/ui/language-entry'

const language = { id: 'l1', name: 'English', proficiency: 'B2' as const }

function renderEntry(props: Partial<React.ComponentProps<typeof LanguageEntry>> = {}) {
  const onToggle = vi.fn()
  render(
    <ul>
      <LanguageEntry
        language={language}
        label="B2 label"
        selectable={false}
        selected={false}
        onToggle={onToggle}
        {...props}
      />
    </ul>,
  )
  return onToggle
}

describe('LanguageEntry', () => {
  it('в режиме просмотра — обычный элемент списка без кнопки', () => {
    renderEntry()

    expect(screen.getByRole('listitem')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'English — B2 label' }),
    ).toBeInTheDocument()
  })

  it('с onOpen — кнопка открытия диалога, клик передаёт язык', async () => {
    const onOpen = vi.fn()
    renderEntry({ onOpen })

    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    await userEvent.click(button)

    expect(onOpen).toHaveBeenCalledWith(language)
  })

  it('в режиме выбора — переключатель aria-pressed, клик вызывает onToggle с названием', async () => {
    const onToggle = renderEntry({ selectable: true, selected: false })

    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(button)

    expect(onToggle).toHaveBeenCalledWith('English')
  })

  it('выбранный элемент помечается aria-pressed=true', () => {
    renderEntry({ selectable: true, selected: true })

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('режим выбора приоритетнее onOpen', async () => {
    const onOpen = vi.fn()
    const onToggle = renderEntry({ selectable: true, onOpen })

    await userEvent.click(screen.getByRole('button'))

    expect(onToggle).toHaveBeenCalledTimes(1)
    expect(onOpen).not.toHaveBeenCalled()
  })
})
