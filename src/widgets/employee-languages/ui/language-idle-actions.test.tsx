import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LanguageIdleActions } from '@/widgets/employee-languages/ui/language-idle-actions'

function renderActions(
  props: Partial<React.ComponentProps<typeof LanguageIdleActions>> = {},
) {
  const handlers = { onAdd: vi.fn(), onStartRemoving: vi.fn() }
  render(
    <LanguageIdleActions
      removing={false}
      pending={false}
      selectedCount={0}
      canAdd
      canRemove
      onCancelRemoving={vi.fn()}
      onDelete={vi.fn()}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('LanguageIdleActions', () => {
  it('показывает кнопки «Добавить» и «Удалить»', () => {
    renderActions()

    expect(screen.getByRole('button', { name: 'languages.add' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'languages.remove' })).toBeEnabled()
  })

  it('клики вызывают onAdd и onStartRemoving', async () => {
    const { onAdd, onStartRemoving } = renderActions()

    await userEvent.click(screen.getByRole('button', { name: 'languages.add' }))
    await userEvent.click(screen.getByRole('button', { name: 'languages.remove' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onStartRemoving).toHaveBeenCalledTimes(1)
  })

  it('если добавлять нечего, кнопка заблокирована и объясняет причину в title', () => {
    renderActions({ canAdd: false })

    const add = screen.getByRole('button', { name: 'languages.add' })
    expect(add).toBeDisabled()
    expect(add).toHaveAttribute('title', 'languages.noAvailable')
  })

  it('если добавление доступно, title не задан', () => {
    renderActions()

    expect(screen.getByRole('button', { name: 'languages.add' })).not.toHaveAttribute(
      'title',
    )
  })

  it('если удалять нечего, кнопка «Удалить» заблокирована', () => {
    renderActions({ canRemove: false })

    expect(screen.getByRole('button', { name: 'languages.remove' })).toBeDisabled()
  })

  it('показывает ошибку', () => {
    renderActions({ error: 'forbidden' })

    expect(screen.getByRole('alert')).toHaveTextContent('languages.errorForbidden')
  })
})
