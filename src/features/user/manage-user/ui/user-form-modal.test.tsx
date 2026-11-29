import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { UserFormState } from '@/features/user/manage-user/model/types'
import { UserFormModal } from '@/features/user/manage-user/ui/user-form-modal'

type Save = (state: UserFormState, formData: FormData) => Promise<UserFormState>

function renderModal(save: Save, onClose = vi.fn()) {
  render(
    <UserFormModal
      title="Пользователь"
      confirmText="Сохранить"
      save={save}
      onClose={onClose}
    >
      <input name="firstName" aria-label="firstName" defaultValue="Анна" />
    </UserFormModal>,
  )
  return onClose
}

describe('UserFormModal', () => {
  it('рендерит диалог с заголовком, полями и кнопкой подтверждения', () => {
    renderModal(vi.fn<Save>())

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Пользователь' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'firstName' })).toBeInTheDocument()
  })

  it('подтверждение вызывает save с данными формы и закрывает модалку', async () => {
    const save = vi.fn<Save>().mockResolvedValue({})
    const onClose = renderModal(save)

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(save.mock.calls[0][1].get('firstName')).toBe('Анна')
  })

  it.each([
    ['required', 'userForm.errorRequired'],
    ['invalidEmail', 'userForm.errorInvalidEmail'],
    ['weakPassword', 'userForm.errorWeakPassword'],
    ['emailTaken', 'userForm.errorEmailTaken'],
    ['detailsNotSaved', 'userForm.errorDetailsNotSaved'],
    ['forbidden', 'userForm.errorForbidden'],
    ['generic', 'userForm.errorGeneric'],
  ] as const)(
    'ошибка %s показывается и модалка остаётся открытой',
    async (error, key) => {
      const save = vi.fn<Save>().mockResolvedValue({ error })
      const onClose = renderModal(save)

      await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(key)
      expect(onClose).not.toHaveBeenCalled()
    },
  )

  it('пока идёт сохранение, кнопка заблокирована', async () => {
    let finish: (state: UserFormState) => void = () => {}
    renderModal(vi.fn<Save>(() => new Promise((resolve) => (finish = resolve))))

    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }))
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Сохранить' })).toBeDisabled(),
    )

    await act(async () => finish({}))
  })

  it('отмена вызывает onClose без сохранения', async () => {
    const save = vi.fn<Save>()
    const onClose = renderModal(save)

    await userEvent.click(screen.getByRole('button', { name: 'modal.cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(save).not.toHaveBeenCalled()
  })
})
