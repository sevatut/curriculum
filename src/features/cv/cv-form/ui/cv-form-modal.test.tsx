import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { CvFormState } from '@/features/cv/cv-form/model/cv-form-error'
import { CvFormModal } from '@/features/cv/cv-form/ui/cv-form-modal'

type Save = (state: CvFormState, formData: FormData) => Promise<CvFormState>

function renderModal(save: Save, onClose = vi.fn()) {
  render(
    <CvFormModal
      title="Заголовок"
      confirmText="Сохранить"
      save={save}
      onClose={onClose}
    >
      <input name="name" aria-label="name" defaultValue="CV" />
    </CvFormModal>,
  )
  return onClose
}

describe('CvFormModal', () => {
  it('рендерит модалку с заголовком, полями и кнопкой подтверждения', () => {
    renderModal(vi.fn<Save>())

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Заголовок' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'name' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeInTheDocument()
  })

  it('подтверждение отправляет форму в save и закрывает модалку при успехе', async () => {
    const save = vi.fn<Save>().mockResolvedValue({})
    const onClose = renderModal(save)

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(save).toHaveBeenCalledTimes(1)
    expect(save.mock.calls[0][0]).toEqual({})
    expect(save.mock.calls[0][1].get('name')).toBe('CV')
  })

  it('при ошибке показывает сообщение и не закрывает модалку', async () => {
    const save = vi.fn<Save>().mockResolvedValue({ error: 'forbidden' })
    const onClose = renderModal(save)

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('cvForm.errorForbidden')
    expect(onClose).not.toHaveBeenCalled()
  })

  it('пока сохранение идёт, кнопка подтверждения заблокирована', async () => {
    let finish: (state: CvFormState) => void = () => {}
    const save = vi.fn<Save>(() => new Promise((resolve) => (finish = resolve)))
    renderModal(save)

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }))
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Сохранить' })).toBeDisabled(),
    )

    await act(async () => finish({}))
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Сохранить' })).toBeEnabled(),
    )
  })

  it('отмена и Escape вызывают onClose без сохранения', async () => {
    const save = vi.fn<Save>()
    const onClose = renderModal(save)

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))
    await userEvent.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(2)
    expect(save).not.toHaveBeenCalled()
  })
})
