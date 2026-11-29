import { getUsers } from '@/entities/user'
import { getEmployeeTableRows } from '@/widgets/employee-table/model/get-employee-table-rows'

vi.mock('@/entities/user', async () => {
  const { userDisplayName } = await import('@/entities/user/model/user-name')
  return { getUsers: vi.fn(), userDisplayName }
})

vi.mock('@/entities/department', async () => {
  const { departmentDisplayName } =
    await import('@/entities/department/model/department-name')
  return { departmentDisplayName }
})

const users = vi.mocked(getUsers)

describe('getEmployeeTableRows', () => {
  it('преобразует пользователей в строки таблицы', async () => {
    users.mockResolvedValue([
      {
        id: 'u1',
        email: 'anna@example.com',
        role: 'Admin',
        department: { id: 'd1', name: 'Отдел разработки (DEV)' },
        position: { id: 'p1', name: 'Инженер' },
        profile: { first_name: 'Анна', last_name: 'Иванова', avatar: 'AAAA' },
      },
    ])

    await expect(getEmployeeTableRows()).resolves.toEqual([
      {
        id: 'u1',
        avatar: 'AAAA',
        displayName: 'Анна Иванова',
        firstName: 'Анна',
        lastName: 'Иванова',
        email: 'anna@example.com',
        role: 'Admin',
        departmentId: 'd1',
        department: 'DEV',
        positionId: 'p1',
        position: 'Инженер',
      },
    ])
  })

  it('для пользователя без профиля, отдела и должности подставляет пустые значения', async () => {
    users.mockResolvedValue([
      {
        id: 'u2',
        email: 'bob@example.com',
        role: 'Employee',
        department: null,
        position: null,
        profile: null,
      },
    ])

    await expect(getEmployeeTableRows()).resolves.toEqual([
      {
        id: 'u2',
        avatar: '',
        displayName: 'bob@example.com',
        firstName: '',
        lastName: '',
        email: 'bob@example.com',
        role: 'Employee',
        departmentId: '',
        department: '',
        positionId: '',
        position: '',
      },
    ])
  })

  it('аватар null превращается в пустую строку', async () => {
    users.mockResolvedValue([
      {
        id: 'u3',
        email: 'e',
        role: 'Employee',
        department: null,
        position: null,
        profile: { first_name: 'А', last_name: 'Б', avatar: null },
      },
    ])

    const [row] = await getEmployeeTableRows()

    expect(row.avatar).toBe('')
  })

  it('для пустого списка возвращает пустой список', async () => {
    users.mockResolvedValue([])

    await expect(getEmployeeTableRows()).resolves.toEqual([])
  })
})
