import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ProfileAvatar } from '@/features/user/change-avatar'
import { useChangeAvatar } from '@/features/user/change-avatar/ui/use-change-avatar'

vi.mock('@/features/user/change-avatar/ui/use-change-avatar', () => ({
  useChangeAvatar: vi.fn(),
}))

type AvatarState = ReturnType<typeof useChangeAvatar>

function mockHook(overrides: Partial<AvatarState> = {}) {
  const state: AvatarState = {
    pending: false,
    error: null,
    inputRef: { current: null },
    pickFile: vi.fn(),
    onFile: vi.fn(),
    onDelete: vi.fn(),
    ...overrides,
  }
  vi.mocked(useChangeAvatar).mockReturnValue(state)
  return state
}

const baseProps = { lng: 'en', userId: 'u1', name: 'Анна Иванова' }

describe('ProfileAvatar', () => {
  it('передаёт lng и userId в хук', () => {
    mockHook()
    render(<ProfileAvatar {...baseProps} src="" editable={false} />)

    expect(useChangeAvatar).toHaveBeenCalledWith('en', 'u1')
  })

  describe('только чтение', () => {
    it('без аватара показывает инициал и не показывает кнопок и подсказок', () => {
      mockHook()
      render(<ProfileAvatar {...baseProps} src="" editable={false} />)

      expect(screen.getByText('А')).toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('с аватаром показывает картинку без кнопок', () => {
      mockHook()
      const { container } = render(
        <ProfileAvatar {...baseProps} src="https://x.test/a.png" editable={false} />,
      )

      expect(container.querySelector('img')).toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('не показывает ошибку', () => {
      mockHook({ error: 'generic' })
      render(<ProfileAvatar {...baseProps} src="" editable={false} />)

      expect(screen.queryByText('profile.errorAvatarGeneric')).not.toBeInTheDocument()
    })
  })

  describe('редактирование, аватар есть', () => {
    it('аватар становится кнопкой удаления', async () => {
      const state = mockHook()
      render(<ProfileAvatar {...baseProps} src="https://x.test/a.png" editable />)

      await userEvent.click(screen.getByRole('button', { name: 'profile.remove' }))

      expect(state.onDelete).toHaveBeenCalledTimes(1)
    })

    it('форма загрузки не показывается', () => {
      mockHook()
      render(<ProfileAvatar {...baseProps} src="https://x.test/a.png" editable />)

      expect(screen.queryByText('profile.uploadHint')).not.toBeInTheDocument()
    })

    it('pending блокирует кнопку удаления', () => {
      mockHook({ pending: true })
      render(<ProfileAvatar {...baseProps} src="https://x.test/a.png" editable />)

      expect(screen.getByRole('button', { name: 'profile.remove' })).toBeDisabled()
    })
  })

  describe('редактирование, аватара нет', () => {
    it('показывает подсказку и две точки входа для выбора файла', async () => {
      const state = mockHook()
      render(<ProfileAvatar {...baseProps} src="" editable />)

      expect(screen.getByText('profile.uploadHint')).toBeInTheDocument()

      await userEvent.click(screen.getByRole('button', { name: 'profile.upload' }))
      await userEvent.click(screen.getByRole('button', { name: /profile.uploadHint/ }))

      expect(state.pickFile).toHaveBeenCalledTimes(2)
    })

    it('выбор файла передаётся в onFile', async () => {
      const state = mockHook()
      const { container } = render(<ProfileAvatar {...baseProps} src="" editable />)
      const file = new File(['x'], 'a.png', { type: 'image/png' })

      await userEvent.upload(
        container.querySelector('input[type="file"]') as HTMLElement,
        file,
      )

      expect(state.onFile).toHaveBeenCalledWith(file)
    })

    it('показывает ошибку загрузки', () => {
      mockHook({ error: 'invalid' })
      render(<ProfileAvatar {...baseProps} src="" editable />)

      expect(screen.getByText('profile.errorAvatarInvalid')).toBeInTheDocument()
    })

    it('pending блокирует кнопки выбора файла', () => {
      mockHook({ pending: true })
      render(<ProfileAvatar {...baseProps} src="" editable />)

      screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled())
    })
  })
})
