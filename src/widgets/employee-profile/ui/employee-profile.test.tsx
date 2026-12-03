import { render, screen } from '@testing-library/react'

import type { UserDetails } from '@/entities/user'
import { EmployeeProfile } from '@/widgets/employee-profile'

vi.mock('@/entities/user', async () => {
  const { userDisplayName } = await import('@/entities/user/model/user-name')
  return { userDisplayName }
})

vi.mock('@/entities/department', async () => {
  const { departmentDisplayName } =
    await import('@/entities/department/model/department-name')
  return { departmentDisplayName }
})

vi.mock('@/features/user/change-avatar', () => ({
  ProfileAvatar: (props: {
    lng: string
    userId: string
    name: string
    src: string
    editable: boolean
  }) => <div data-testid="avatar">{JSON.stringify(props)}</div>,
}))

vi.mock('@/widgets/employee-profile/ui/employee-profile-form', () => ({
  EmployeeProfileForm: (props: Record<string, unknown>) => (
    <div data-testid="form">{JSON.stringify(props)}</div>
  ),
}))

const user: UserDetails = {
  id: 'u1',
  email: 'anna@example.com',
  department: { id: 'd1', name: 'Отдел разработки (DEV)' },
  position: { id: 'p1', name: 'Инженер' },
  profile: {
    first_name: 'Анна',
    last_name: 'Иванова',
    full_name: 'Анна Иванова',
    avatar: 'AAAA',
  },
}
const departments = [{ id: 'd1', name: 'Отдел разработки (DEV)' }]
const positions = [{ id: 'p1', name: 'Инженер' }]

async function renderProfile(
  overrides: Partial<React.ComponentProps<typeof EmployeeProfile>> = {},
) {
  const ui = await EmployeeProfile({
    lng: 'en',
    user,
    editable: true,
    departments,
    positions,
    ...overrides,
  })
  return render(ui)
}

const props = (testId: string) => JSON.parse(screen.getByTestId(testId).textContent!)

describe('EmployeeProfile', () => {
  it('показывает имя пользователя заголовком и email', async () => {
    await renderProfile()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Анна Иванова' }),
    ).toBeInTheDocument()
    expect(screen.getByText('anna@example.com')).toBeInTheDocument()
  })

  it('без профиля вместо имени показывает email', async () => {
    await renderProfile({ user: { ...user, profile: null } })

    expect(
      screen.getByRole('heading', { level: 1, name: 'anna@example.com' }),
    ).toBeInTheDocument()
  })

  it('передаёт в аватар данные пользователя', async () => {
    await renderProfile({ editable: false })

    expect(props('avatar')).toEqual({
      lng: 'en',
      userId: 'u1',
      name: 'Анна Иванова',
      src: 'AAAA',
      editable: false,
    })
  })

  it('без аватара передаёт пустой src', async () => {
    await renderProfile({
      user: { ...user, profile: { ...user.profile!, avatar: null } },
    })

    expect(props('avatar').src).toBe('')
  })

  it('передаёт в форму значения, права и справочники (с коротким названием отдела)', async () => {
    await renderProfile()

    expect(props('form')).toEqual({
      lng: 'en',
      userId: 'u1',
      editable: true,
      values: {
        firstName: 'Анна',
        lastName: 'Иванова',
        departmentId: 'd1',
        positionId: 'p1',
      },
      departments: [{ id: 'd1', name: 'DEV' }],
      positions,
    })
  })
})
