import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ProfileFormFields } from '@/widgets/employee-profile/ui/profile-form-fields'

const departments = [
  { id: 'd1', name: 'Разработка' },
  { id: 'd2', name: 'Тестирование' },
]
const positions = [{ id: 'p1', name: 'Инженер' }]
const values = {
  firstName: 'Анна',
  lastName: 'Иванова',
  departmentId: 'd1',
  positionId: '',
}

function renderFields(editable = true, onSelectChange = vi.fn()) {
  render(
    <form data-testid="form">
      <ProfileFormFields
        values={values}
        editable={editable}
        departments={departments}
        positions={positions}
        onSelectChange={onSelectChange}
      />
    </form>,
  )
  return onSelectChange
}

describe('ProfileFormFields', () => {
  it('показывает имя и фамилию с автозаполнением', () => {
    renderFields()

    const first = screen.getByRole('textbox', { name: 'profile.firstName' })
    expect(first).toHaveValue('Анна')
    expect(first).toHaveAttribute('autocomplete', 'given-name')
    expect(screen.getByRole('textbox', { name: 'profile.lastName' })).toHaveAttribute(
      'autocomplete',
      'family-name',
    )
  })

  it('показывает выбранный отдел и пустую должность', () => {
    renderFields()

    expect(
      screen.getByRole('button', { name: 'profile.department' }),
    ).toHaveTextContent('Разработка')
    expect(screen.getByRole('button', { name: 'profile.position' })).toHaveTextContent(
      '',
    )
  })

  it('в режиме только чтения все поля заблокированы', () => {
    renderFields(false)

    screen.getAllByRole('textbox').forEach((field) => expect(field).toBeDisabled())
    expect(screen.getByRole('button', { name: 'profile.department' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'profile.position' })).toBeDisabled()
  })

  it('выбор отдела вызывает onSelectChange("departmentId", id)', async () => {
    const onSelectChange = renderFields()

    await userEvent.click(screen.getByRole('button', { name: 'profile.department' }))
    await userEvent.click(screen.getByRole('option', { name: 'Тестирование' }))

    expect(onSelectChange).toHaveBeenCalledWith('departmentId', 'd2')
  })

  it('выбор должности вызывает onSelectChange("positionId", id)', async () => {
    const onSelectChange = renderFields()

    await userEvent.click(screen.getByRole('button', { name: 'profile.position' }))
    await userEvent.click(screen.getByRole('option', { name: 'Инженер' }))

    expect(onSelectChange).toHaveBeenCalledWith('positionId', 'p1')
  })

  it('имена полей формы соответствуют схеме', () => {
    renderFields()

    const form = screen.getByTestId('form') as HTMLFormElement
    expect(Object.fromEntries(new FormData(form).entries())).toEqual({
      firstName: 'Анна',
      lastName: 'Иванова',
      departmentId: 'd1',
      positionId: '',
    })
  })
})
