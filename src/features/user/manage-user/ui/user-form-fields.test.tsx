import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { UserFormFields } from '@/features/user/manage-user/ui/user-form-fields'

const departments = [
  { value: 'd1', label: 'Разработка' },
  { value: 'd2', label: 'Тестирование' },
]
const positions = [{ value: 'p1', label: 'Инженер' }]
const values = {
  firstName: 'Анна',
  lastName: 'Иванова',
  departmentId: 'd2',
  positionId: '',
  role: 'Admin' as const,
}

function renderFields() {
  return render(
    <form data-testid="form">
      <UserFormFields values={values} departments={departments} positions={positions} />
    </form>,
  )
}

function formValues() {
  const form = screen.getByTestId('form') as HTMLFormElement
  return Object.fromEntries(new FormData(form).entries())
}

describe('UserFormFields', () => {
  it('рендерит поля имени и фамилии с начальными значениями', () => {
    renderFields()

    expect(screen.getByRole('textbox', { name: 'profile.firstName' })).toHaveValue(
      'Анна',
    )
    expect(screen.getByRole('textbox', { name: 'profile.lastName' })).toHaveValue(
      'Иванова',
    )
  })

  it('рендерит селекторы отдела, должности и роли с выбранными значениями', () => {
    renderFields()

    expect(
      screen.getByRole('button', { name: 'profile.department' }),
    ).toHaveTextContent('Тестирование')
    expect(screen.getByRole('button', { name: 'profile.position' })).toHaveTextContent(
      '',
    )
    expect(screen.getByRole('button', { name: 'userForm.role' })).toHaveTextContent(
      'role.admin',
    )
  })

  it('все значения попадают в данные формы', () => {
    renderFields()

    expect(formValues()).toEqual({
      firstName: 'Анна',
      lastName: 'Иванова',
      departmentId: 'd2',
      positionId: '',
      role: 'Admin',
    })
  })

  it('у отдела и должности есть пустой вариант, у роли — нет', async () => {
    renderFields()

    await userEvent.click(screen.getByRole('button', { name: 'profile.department' }))
    expect(screen.getAllByRole('option')).toHaveLength(3)
    await userEvent.keyboard('{Escape}')

    await userEvent.click(screen.getByRole('button', { name: 'userForm.role' }))
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'role.employee',
      'role.admin',
    ])
  })

  it('выбор отдела обновляет данные формы', async () => {
    renderFields()

    await userEvent.click(screen.getByRole('button', { name: 'profile.department' }))
    await userEvent.click(screen.getByRole('option', { name: 'Разработка' }))

    expect(formValues()).toMatchObject({ departmentId: 'd1' })
  })

  it('выбор роли обновляет данные формы', async () => {
    renderFields()

    await userEvent.click(screen.getByRole('button', { name: 'userForm.role' }))
    await userEvent.click(screen.getByRole('option', { name: 'role.employee' }))

    expect(formValues()).toMatchObject({ role: 'Employee' })
  })
})
