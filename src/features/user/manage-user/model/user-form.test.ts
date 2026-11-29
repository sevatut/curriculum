import {
  emptyUserDetails,
  newUserSchema,
  userDetailsSchema,
} from '@/features/user/manage-user/model/user-form'

const details = {
  firstName: 'Анна',
  lastName: 'Иванова',
  departmentId: 'd1',
  positionId: 'p1',
  role: 'Employee',
}

describe('userDetailsSchema', () => {
  it('принимает корректные данные', () => {
    expect(userDetailsSchema.safeParse(details).success).toBe(true)
  })

  it('требует имя и фамилию (после trim)', () => {
    expect(userDetailsSchema.safeParse({ ...details, firstName: '  ' }).success).toBe(
      false,
    )
    expect(userDetailsSchema.safeParse({ ...details, lastName: '' }).success).toBe(
      false,
    )
  })

  it('отдел и должность могут быть пустыми', () => {
    expect(
      userDetailsSchema.safeParse({ ...details, departmentId: '', positionId: '' })
        .success,
    ).toBe(true)
  })

  it('роль должна быть Employee или Admin', () => {
    expect(userDetailsSchema.safeParse({ ...details, role: 'Admin' }).success).toBe(
      true,
    )
    expect(userDetailsSchema.safeParse({ ...details, role: 'Boss' }).success).toBe(
      false,
    )
  })
})

describe('newUserSchema', () => {
  const valid = { ...details, email: 'a@b.co', password: '12345678' }

  it('принимает корректные данные нового пользователя', () => {
    expect(newUserSchema.safeParse(valid).success).toBe(true)
  })

  it('требует корректный email', () => {
    expect(newUserSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false)
  })

  it('требует пароль не короче 8 символов', () => {
    expect(newUserSchema.safeParse({ ...valid, password: '1234567' }).success).toBe(
      false,
    )
  })
})

describe('emptyUserDetails', () => {
  it('роль по умолчанию — Employee, остальные поля пустые', () => {
    expect(emptyUserDetails).toEqual({
      firstName: '',
      lastName: '',
      departmentId: '',
      positionId: '',
      role: 'Employee',
    })
  })
})
