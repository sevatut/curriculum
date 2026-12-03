import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Modal } from '@/shared/ui/modal/modal'

function renderModal(props: Partial<React.ComponentProps<typeof Modal>> = {}) {
  const onCancel = vi.fn()
  const onConfirm = vi.fn()
  render(
    <Modal
      title="Заголовок"
      confirmText="Подтвердить"
      onCancel={onCancel}
      onConfirm={onConfirm}
      {...props}
    >
      <p>Содержимое</p>
    </Modal>,
  )
  return { onCancel, onConfirm }
}

describe('Modal', () => {
  it('рендерит диалог с заголовком, содержимым и кнопками', () => {
    renderModal()

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('heading', { name: 'Заголовок' })).toBeInTheDocument()
    expect(screen.getByText('Содержимое')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Подтвердить' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'modal.cancel' })).toBeInTheDocument()
  })

  it('рендерится в document.body через портал', () => {
    const { baseElement } = render(
      <div data-testid="host">
        <Modal title="T" confirmText="OK" onCancel={() => {}} onConfirm={() => {}}>
          x
        </Modal>
      </div>,
    )

    expect(screen.getByTestId('host')).not.toContainElement(screen.getByRole('dialog'))
    expect(baseElement).toContainElement(screen.getByRole('dialog'))
  })

  it('вызывает onConfirm по кнопке подтверждения', async () => {
    const { onConfirm, onCancel } = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'Подтвердить' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('вызывает onCancel по кнопке отмены', async () => {
    const { onCancel } = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('вызывает onCancel по кнопке закрытия (крестик)', async () => {
    const { onCancel } = renderModal()

    await userEvent.click(screen.getByRole('button', { name: 'modal.close' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('вызывает onCancel по Escape', async () => {
    const { onCancel } = renderModal()

    await userEvent.keyboard('{Escape}')

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('другие клавиши не закрывают модалку', async () => {
    const { onCancel } = renderModal()

    await userEvent.keyboard('{Enter}a')

    expect(onCancel).not.toHaveBeenCalled()
  })

  it('клик по затемнению вызывает onCancel, клик внутри диалога — нет', async () => {
    const { onCancel } = renderModal()

    await userEvent.click(screen.getByText('Содержимое'))
    expect(onCancel).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('dialog').parentElement as HTMLElement)
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('confirmDisabled блокирует кнопку подтверждения', async () => {
    const { onConfirm } = renderModal({ confirmDisabled: true })

    const button = screen.getByRole('button', { name: 'Подтвердить' })
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('добавляет className к диалогу', () => {
    renderModal({ className: 'w-96' })

    expect(screen.getByRole('dialog')).toHaveClass('w-96')
  })

  it('снимает обработчик Escape при размонтировании', async () => {
    const onCancel = vi.fn()
    const { unmount } = render(
      <Modal title="T" confirmText="OK" onCancel={onCancel} onConfirm={() => {}}>
        x
      </Modal>,
    )

    unmount()
    await userEvent.keyboard('{Escape}')

    expect(onCancel).not.toHaveBeenCalled()
  })
})
