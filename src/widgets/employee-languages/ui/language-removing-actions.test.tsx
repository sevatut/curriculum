import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LanguageRemovingActions } from '@/widgets/employee-languages/ui/language-removing-actions'

function renderActions(
  props: Partial<React.ComponentProps<typeof LanguageRemovingActions>> = {},
) {
  const handlers = { onCancelRemoving: vi.fn(), onDelete: vi.fn() }
  render(
    <LanguageRemovingActions
      removing
      pending={false}
      selectedCount={2}
      canAdd
      canRemove
      onAdd={vi.fn()}
      onStartRemoving={vi.fn()}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('LanguageRemovingActions', () => {
  it('показывает «Отмена» и «Удалить» со счётчиком выбранных', () => {
    renderActions({ selectedCount: 3 })

    expect(screen.getByRole('button', { name: 'languages.cancel' })).toBeEnabled()
    expect(screen.getByRole('button', { name: /languages\.delete/ })).toHaveTextContent(
      '3',
    )
  })

  it('без выбранных языков «Удалить» заблокировано и счётчика нет', () => {
    renderActions({ selectedCount: 0 })

    const remove = screen.getByRole('button', { name: 'languages.delete' })
    expect(remove).toBeDisabled()
    expect(remove).not.toHaveTextContent(/\d/)
  })

  it('клики вызывают onCancelRemoving и onDelete', async () => {
    const { onCancelRemoving, onDelete } = renderActions()

    await userEvent.click(screen.getByRole('button', { name: 'languages.cancel' }))
    await userEvent.click(screen.getByRole('button', { name: /languages\.delete/ }))

    expect(onCancelRemoving).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('pending блокирует обе кнопки', () => {
    renderActions({ pending: true })

    expect(screen.getByRole('button', { name: 'languages.cancel' })).toBeDisabled()
    expect(screen.getByRole('button', { name: /languages\.delete/ })).toBeDisabled()
  })

  it('показывает ошибку', () => {
    renderActions({ error: 'generic' })

    expect(screen.getByRole('alert')).toHaveTextContent('languages.errorGeneric')
  })
})
