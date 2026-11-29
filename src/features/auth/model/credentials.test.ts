import { parseCredentials } from '@/features/auth/model/credentials'

function form(values: Record<string, string>) {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}

describe('parseCredentials', () => {
  describe('login', () => {
    it('принимает email и любой непустой пароль', () => {
      expect(
        parseCredentials(form({ email: ' a@b.co ', password: '1' }), 'login'),
      ).toEqual({
        success: true,
        data: { email: 'a@b.co', password: '1' },
      })
    })

    it('пустая форма даёт required', () => {
      expect(parseCredentials(form({}), 'login')).toEqual({
        success: false,
        formError: 'required',
      })
    })

    it('некорректный email даёт invalidEmail', () => {
      expect(parseCredentials(form({ email: 'bad', password: '1' }), 'login')).toEqual({
        success: false,
        formError: 'invalidEmail',
      })
    })
  })

  describe('signup', () => {
    it('принимает пароль от 8 символов', () => {
      expect(
        parseCredentials(form({ email: 'a@b.co', password: '12345678' }), 'signup'),
      ).toMatchObject({ success: true })
    })

    it('короткий пароль даёт weakPassword (на логине он бы прошёл)', () => {
      expect(
        parseCredentials(form({ email: 'a@b.co', password: '123' }), 'signup'),
      ).toEqual({
        success: false,
        formError: 'weakPassword',
      })
      expect(
        parseCredentials(form({ email: 'a@b.co', password: '123' }), 'login'),
      ).toMatchObject({
        success: true,
      })
    })
  })
})
