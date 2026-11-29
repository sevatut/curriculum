import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { saveEmployeeProfile } from '@/widgets/employee-profile/api/save-employee-profile'
import { EmployeeProfileForm } from '@/widgets/employee-profile/ui/employee-profile-form'

vi.mock('@/widgets/employee-profile/api/save-employee-profile', () => ({
  saveEmployeeProfile: vi.fn(),
}))

const save = vi.mocked(saveEmployeeProfile)

const departments = [
  { id: 'd1', name: 'Разработка' },
  { id: 'd2', name: 'Тестирование' },
]
const positions = [{ id: 'p1', name: 'Инженер' }]
const values = {
  firstName: 'Анна',
  lastName: 'Иванова',
  departmentId: 'd1',
  positionId: 'p1',
}

function renderForm(editable = true) {
  return render(
    <EmployeeProfileForm
      lng="en"
      userId="u1"
      editable={editable}
      values={values}
      departments={departments}
      positions={positions}
    />,
  )
}

const submitButton = () => screen.getByRole('button', { name: 'profile.update' })
const firstName = () => screen.getByRole('textbox', { name: 'profile.firstName' })

describe('EmployeeProfileForm', () => {
  beforeEach(() => {
    save.mockImplementation(async () => ({ savedAt: Date.now() + 1 }))
  })

  it('подставляет значения профиля', () => {
    renderForm()

    expect(firstName()).toHaveValue('Анна')
    expect(screen.getByRole('textbox', { name: 'profile.lastName' })).toHaveValue(
      'Иванова',
    )
    expect(
      screen.getByRole('button', { name: 'profile.department' }),
    ).toHaveTextContent('Разработка')
  })

  it('в режиме только чтения всё заблокировано', () => {
    renderForm(false)

    screen.getAllByRole('textbox').forEach((field) => expect(field).toBeDisabled())
    expect(submitButton()).toBeDisabled()
  })

  it('пока ничего не изменено, кнопка заблокирована', () => {
    renderForm()

    expect(submitButton()).toBeDisabled()
  })

  it('правка текста разблокирует кнопку, возврат к исходному — снова блокирует', async () => {
    renderForm()

    await userEvent.type(firstName(), 'я')
    expect(submitButton()).toBeEnabled()

    await userEvent.type(firstName(), '{Backspace}')
    expect(submitButton()).toBeDisabled()
  })

  it('смена отдела тоже разблокирует кнопку', async () => {
    renderForm()

    await userEvent.click(screen.getByRole('button', { name: 'profile.department' }))
    await userEvent.click(screen.getByRole('option', { name: 'Тестирование' }))

    expect(submitButton()).toBeEnabled()
  })

  it('возврат отдела к исходному значению блокирует кнопку', async () => {
    renderForm()
    const department = () => screen.getByRole('button', { name: 'profile.department' })

    await userEvent.click(department())
    await userEvent.click(screen.getByRole('option', { name: 'Тестирование' }))
    await userEvent.click(department())
    await userEvent.click(screen.getByRole('option', { name: 'Разработка' }))

    expect(submitButton()).toBeDisabled()
  })

  it('отправка вызывает saveEmployeeProfile(lng, userId, …) с данными формы', async () => {
    renderForm()

    await userEvent.type(firstName(), 'я')
    await userEvent.click(screen.getByRole('button', { name: 'profile.department' }))
    await userEvent.click(screen.getByRole('option', { name: 'Тестирование' }))
    await userEvent.click(submitButton())

    await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(1))
    const [lng, userId, , formData] = save.mock.calls[0]
    expect(lng).toBe('en')
    expect(userId).toBe('u1')
    expect(Object.fromEntries(formData.entries())).toEqual({
      firstName: 'Анная',
      lastName: 'Иванова',
      departmentId: 'd2',
      positionId: 'p1',
    })
  })

  it('после успешного сохранения кнопка снова блокируется', async () => {
    renderForm()

    await userEvent.type(firstName(), 'я')
    await userEvent.click(submitButton())

    await vi.waitFor(() => expect(submitButton()).toBeDisabled())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    ['required', 'profile.errorRequired'],
    ['generic', 'profile.errorGeneric'],
    ['forbidden', 'profile.errorForbidden'],
    ['assignment', 'profile.errorAssignment'],
  ] as const)('ошибка %s показывается в role="alert"', async (error, key) => {
    save.mockResolvedValue({ error })
    renderForm()

    await userEvent.type(firstName(), 'я')
    await userEvent.click(submitButton())

    expect(await screen.findByRole('alert')).toHaveTextContent(key)
  })

  it('пока идёт сохранение, кнопка заблокирована', async () => {
    let finish: (state: { savedAt?: number }) => void = () => {}
    save.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
    renderForm()

    await userEvent.type(firstName(), 'я')
    await userEvent.click(submitButton())
    await vi.waitFor(() => expect(submitButton()).toBeDisabled())

    await act(async () => finish({ savedAt: Date.now() + 1 }))
  })
})
