import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AvatarRemoveButton } from '@/features/user/change-avatar/ui/avatar-remove-button'

describe('AvatarRemoveButton', () => {
  it('рендерит кнопку с подписью и содержимым', () => {
    render(
      <AvatarRemoveButton pending={false} label="Удалить" onDelete={vi.fn()}>
        <span>аватар</span>
      </AvatarRemoveButton>,
    )

    expect(screen.getByRole('button', { name: 'Удалить' })).toHaveAttribute(
      'type',
      'button',
    )
    expect(screen.getByText('аватар')).toBeInTheDocument()
  })

  it('вызывает onDelete по клику', async () => {
    const onDelete = vi.fn()
    render(
      <AvatarRemoveButton pending={false} label="Удалить" onDelete={onDelete}>
        x
      </AvatarRemoveButton>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }))

    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('pending блокирует кнопку', async () => {
    const onDelete = vi.fn()
    render(
      <AvatarRemoveButton pending label="Удалить" onDelete={onDelete}>
        x
      </AvatarRemoveButton>,
    )

    const button = screen.getByRole('button', { name: 'Удалить' })
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(onDelete).not.toHaveBeenCalled()
  })
})
