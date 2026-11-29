import { render, screen } from '@testing-library/react'

import { LanguageActions } from '@/widgets/employee-languages/ui/language-actions'

const base = {
  pending: false,
  selectedCount: 1,
  canAdd: true,
  canRemove: true,
  onAdd: vi.fn(),
  onStartRemoving: vi.fn(),
  onCancelRemoving: vi.fn(),
  onDelete: vi.fn(),
}

describe('LanguageActions', () => {
  it('в обычном режиме показывает «Добавить» и «Удалить»', () => {
    render(<LanguageActions {...base} removing={false} />)

    expect(screen.getByRole('button', { name: 'languages.add' })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'languages.cancel' }),
    ).not.toBeInTheDocument()
  })

  it('в режиме удаления показывает «Отмена» и «Удалить выбранные»', () => {
    render(<LanguageActions {...base} removing />)

    expect(screen.getByRole('button', { name: 'languages.cancel' })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'languages.add' }),
    ).not.toBeInTheDocument()
  })
})
