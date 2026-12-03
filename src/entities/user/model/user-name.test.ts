import { userDisplayName, userInitial } from '@/entities/user/model/user-name'

describe('userDisplayName', () => {
  it('без профиля возвращает email', () => {
    expect(userDisplayName({ email: 'a@b.co', profile: null })).toBe('a@b.co')
  })

  it('предпочитает full_name', () => {
    expect(
      userDisplayName({
        email: 'a@b.co',
        profile: {
          first_name: 'Анна',
          last_name: 'Иванова',
          full_name: ' Анна Петровна Иванова ',
        },
      }),
    ).toBe('Анна Петровна Иванова')
  })

  it('если full_name пустой, склеивает имя и фамилию', () => {
    expect(
      userDisplayName({
        email: 'a@b.co',
        profile: { first_name: 'Анна', last_name: 'Иванова', full_name: '  ' },
      }),
    ).toBe('Анна Иванова')
  })

  it('без full_name склеивает имя и фамилию', () => {
    expect(
      userDisplayName({
        email: 'a@b.co',
        profile: { first_name: 'Анна', last_name: 'Иванова' },
      }),
    ).toBe('Анна Иванова')
  })

  it('возвращает только имя, если фамилии нет', () => {
    expect(
      userDisplayName({
        email: 'a@b.co',
        profile: { first_name: 'Анна', last_name: '' },
      }),
    ).toBe('Анна')
  })

  it('если имя и фамилия пустые, возвращает email', () => {
    expect(
      userDisplayName({ email: 'a@b.co', profile: { first_name: '', last_name: '' } }),
    ).toBe('a@b.co')
  })
})

describe('userInitial', () => {
  it('возвращает первую букву в верхнем регистре', () => {
    expect(userInitial('анна')).toBe('А')
    expect(userInitial('  bob')).toBe('B')
  })

  it('для пустой строки возвращает "?"', () => {
    expect(userInitial('')).toBe('?')
    expect(userInitial('   ')).toBe('?')
  })
})
