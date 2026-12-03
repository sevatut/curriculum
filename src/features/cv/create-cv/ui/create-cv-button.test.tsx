import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CreateCvButton } from '@/features/cv/create-cv/ui/create-cv-button'

vi.mock('@/features/cv/create-cv/ui/create-cv-modal', () => ({
  CreateCvModal: ({ onClose }: { onClose: () => void }) => (
    <div role="dialog">
      Модалка создания
      <button onClick={onClose}>закрыть</button>
    </div>
  ),
}))

describe('CreateCvButton', () => {
  it('показывает кнопку и не показывает модалку по умолчанию', () => {
    render(<CreateCvButton />)

    expect(screen.getByRole('button', { name: 'create' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('по клику открывает модалку, а закрытие её прячет', async () => {
    render(<CreateCvButton />)

    await userEvent.click(screen.getByRole('button', { name: 'create' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'закрыть' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('пробрасывает className на кнопку', () => {
    render(<CreateCvButton className="extra" />)

    expect(screen.getByRole('button', { name: 'create' })).toHaveClass('extra')
  })
})
