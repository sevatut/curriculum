import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AvatarUploadPrompt } from '@/features/user/change-avatar/ui/avatar-upload-prompt'

function renderPrompt(
  props: Partial<React.ComponentProps<typeof AvatarUploadPrompt>> = {},
) {
  const inputRef = createRef<HTMLInputElement>()
  const onPick = vi.fn()
  const onFile = vi.fn()
  const { container } = render(
    <AvatarUploadPrompt
      pending={false}
      inputRef={inputRef}
      uploadLabel="Загрузить"
      hint="PNG, JPG до 500 КБ"
      onPick={onPick}
      onFile={onFile}
      {...props}
    />,
  )
  return {
    inputRef,
    onPick,
    onFile,
    input: container.querySelector('input') as HTMLInputElement,
  }
}

describe('AvatarUploadPrompt', () => {
  it('показывает подпись и подсказку', () => {
    renderPrompt()

    expect(screen.getByRole('button', { name: /Загрузить/ })).toBeInTheDocument()
    expect(screen.getByText('PNG, JPG до 500 КБ')).toBeInTheDocument()
  })

  it('кнопка вызывает onPick', async () => {
    const { onPick } = renderPrompt()

    await userEvent.click(screen.getByRole('button'))

    expect(onPick).toHaveBeenCalledTimes(1)
  })

  it('pending блокирует кнопку', () => {
    renderPrompt({ pending: true })

    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('скрытый file-input принимает только допустимые типы и привязан к ref', () => {
    const { input, inputRef } = renderPrompt()

    expect(input).toHaveAttribute('type', 'file')
    expect(input).toHaveAttribute('accept', 'image/png,image/jpeg,image/gif')
    expect(inputRef.current).toBe(input)
  })

  it('выбранный файл передаётся в onFile, а значение input сбрасывается', async () => {
    const { input, onFile } = renderPrompt()
    const file = new File(['x'], 'a.png', { type: 'image/png' })

    await userEvent.upload(input, file)

    expect(onFile).toHaveBeenCalledWith(file)
    expect(input.value).toBe('')
  })
})
