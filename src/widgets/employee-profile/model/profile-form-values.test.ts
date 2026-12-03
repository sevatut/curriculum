import {
  isProfileChanged,
  profileSchema,
  profileValues,
  readProfileForm,
} from '@/widgets/employee-profile/model/profile-form-values'

function form(values: Record<string, string>) {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}

const base = {
  firstName: 'Анна',
  lastName: 'Иванова',
  departmentId: 'd1',
  positionId: 'p1',
}

describe('profileValues', () => {
  it('собирает значения формы из пользователя', () => {
    expect(
      profileValues({
        profile: { first_name: 'Анна', last_name: 'Иванова' },
        department: { id: 'd1' },
        position: { id: 'p1' },
      }),
    ).toEqual(base)
  })

  it('для отсутствующих профиля, отдела и должности подставляет пустые строки', () => {
    expect(profileValues({ profile: null, department: null, position: null })).toEqual({
      firstName: '',
      lastName: '',
      departmentId: '',
      positionId: '',
    })
  })
})

describe('readProfileForm', () => {
  it('читает поля формы и обрезает пробелы в именах', () => {
    expect(
      readProfileForm(form({ ...base, firstName: '  Анна ', lastName: ' Иванова  ' })),
    ).toEqual(base)
  })

  it('отсутствующие поля становятся пустыми строками', () => {
    expect(readProfileForm(form({}))).toEqual({
      firstName: '',
      lastName: '',
      departmentId: '',
      positionId: '',
    })
  })
})

describe('profileSchema', () => {
  it('принимает корректные данные', () => {
    expect(profileSchema.safeParse(base).success).toBe(true)
  })

  it('требует имя и фамилию', () => {
    expect(profileSchema.safeParse({ ...base, firstName: '   ' }).success).toBe(false)
    expect(profileSchema.safeParse({ ...base, lastName: '' }).success).toBe(false)
  })

  it('отдел и должность могут быть пустыми', () => {
    expect(
      profileSchema.safeParse({ ...base, departmentId: '', positionId: '' }).success,
    ).toBe(true)
  })
})

describe('isProfileChanged', () => {
  it('false при одинаковых значениях', () => {
    expect(isProfileChanged({ ...base }, base)).toBe(false)
  })

  it.each(['firstName', 'lastName', 'departmentId', 'positionId'] as const)(
    'true, если изменилось поле %s',
    (field) => {
      expect(isProfileChanged({ ...base, [field]: 'другое' }, base)).toBe(true)
    },
  )
})
