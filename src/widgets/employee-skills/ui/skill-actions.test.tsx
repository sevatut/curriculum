import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SkillActions } from '@/widgets/employee-skills/ui/skill-actions'

function renderActions(props: Partial<React.ComponentProps<typeof SkillActions>> = {}) {
  const handlers = {
    onAdd: vi.fn(),
    onStartRemoving: vi.fn(),
    onCancelRemoving: vi.fn(),
    onDelete: vi.fn(),
  }
  render(
    <SkillActions
      removing={false}
      pending={false}
      selectedCount={0}
      canAdd
      canRemove
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('SkillActions', () => {
  describe('обычный режим', () => {
    it('показывает «Добавить» и «Удалить»', () => {
      renderActions()

      expect(screen.getByRole('button', { name: 'skills.add' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'skills.remove' })).toBeEnabled()
      expect(
        screen.queryByRole('button', { name: 'skills.cancel' }),
      ).not.toBeInTheDocument()
    })

    it('клики вызывают onAdd и onStartRemoving', async () => {
      const { onAdd, onStartRemoving } = renderActions()

      await userEvent.click(screen.getByRole('button', { name: 'skills.add' }))
      await userEvent.click(screen.getByRole('button', { name: 'skills.remove' }))

      expect(onAdd).toHaveBeenCalledTimes(1)
      expect(onStartRemoving).toHaveBeenCalledTimes(1)
    })

    it('если добавлять нечего, кнопка заблокирована и в title объяснение', () => {
      renderActions({ canAdd: false })

      const add = screen.getByRole('button', { name: 'skills.add' })
      expect(add).toBeDisabled()
      expect(add).toHaveAttribute('title', 'skills.noAvailable')
    })

    it('если удалять нечего, «Удалить» заблокировано', () => {
      renderActions({ canRemove: false })

      expect(screen.getByRole('button', { name: 'skills.remove' })).toBeDisabled()
    })
  })

  describe('режим удаления', () => {
    it('показывает «Отмена» и «Удалить» вместо добавления', () => {
      renderActions({ removing: true })

      expect(screen.getByRole('button', { name: 'skills.cancel' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /skills\.delete/ })).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'skills.add' }),
      ).not.toBeInTheDocument()
    })

    it('без выбранных навыков «Удалить» заблокировано и без счётчика', () => {
      renderActions({ removing: true, selectedCount: 0 })

      const button = screen.getByRole('button', { name: 'skills.delete' })
      expect(button).toBeDisabled()
    })

    it('с выбранными навыками показывает счётчик и вызывает onDelete', async () => {
      const { onDelete } = renderActions({ removing: true, selectedCount: 3 })

      const button = screen.getByRole('button', { name: /skills\.delete/ })
      expect(button).toBeEnabled()
      expect(button).toHaveTextContent('3')
      await userEvent.click(button)

      expect(onDelete).toHaveBeenCalledTimes(1)
    })

    it('«Отмена» вызывает onCancelRemoving', async () => {
      const { onCancelRemoving } = renderActions({ removing: true })

      await userEvent.click(screen.getByRole('button', { name: 'skills.cancel' }))

      expect(onCancelRemoving).toHaveBeenCalledTimes(1)
    })

    it('pending блокирует обе кнопки', () => {
      renderActions({ removing: true, selectedCount: 1, pending: true })

      expect(screen.getByRole('button', { name: 'skills.cancel' })).toBeDisabled()
      expect(screen.getByRole('button', { name: /skills\.delete/ })).toBeDisabled()
    })
  })

  describe('ошибка', () => {
    it('без ошибки сообщения нет', () => {
      renderActions()

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it.each([
      ['required', 'skills.errorRequired'],
      ['duplicate', 'skills.errorDuplicate'],
      ['forbidden', 'skills.errorForbidden'],
      ['generic', 'skills.errorGeneric'],
    ] as const)('ошибка %s показывается в role="alert"', (error, key) => {
      renderActions({ error })

      expect(screen.getByRole('alert')).toHaveTextContent(key)
    })
  })
})
