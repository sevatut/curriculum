import { appRoutes, isAuthPath } from '@/shared/routes/routes'

describe('appRoutes', () => {
  it('строит корневые маршруты с учётом языка', () => {
    expect(appRoutes.home('en')).toBe('/en')
    expect(appRoutes.settings('ru')).toBe('/ru/settings')
    expect(appRoutes.skills.list('en')).toBe('/en/skills')
    expect(appRoutes.languages.list('ru')).toBe('/ru/languages')
  })

  it('строит маршруты авторизации', () => {
    expect(appRoutes.auth.login('en')).toBe('/en/auth/login')
    expect(appRoutes.auth.signup('en')).toBe('/en/auth/signup')
    expect(appRoutes.auth.logout('ru')).toBe('/ru/auth/logout')
  })

  it('строит маршруты сотрудников', () => {
    expect(appRoutes.employees.list('en')).toBe('/en/employees')
    expect(appRoutes.employees.item('en', '42')).toBe('/en/employees/42')
    expect(appRoutes.employees.profile('en', '42')).toBe('/en/employees/42/profile')
    expect(appRoutes.employees.skills('en', '42')).toBe('/en/employees/42/skills')
    expect(appRoutes.employees.languages('en', '42')).toBe('/en/employees/42/languages')
  })

  it('строит маршруты резюме', () => {
    expect(appRoutes.cvs.list('en')).toBe('/en/cvs')
    expect(appRoutes.cvs.details('en', '7')).toBe('/en/cvs/7/details')
    expect(appRoutes.cvs.skills('en', '7')).toBe('/en/cvs/7/skills')
    expect(appRoutes.cvs.projects('en', '7')).toBe('/en/cvs/7/projects')
    expect(appRoutes.cvs.preview('en', '7')).toBe('/en/cvs/7/preview')
  })
})

describe('isAuthPath', () => {
  it('узнаёт корень auth и вложенные пути', () => {
    expect(isAuthPath('/en/auth', 'en')).toBe(true)
    expect(isAuthPath('/en/auth/login', 'en')).toBe(true)
  })

  it('не принимает другие разделы и другой язык', () => {
    expect(isAuthPath('/en/employees', 'en')).toBe(false)
    expect(isAuthPath('/ru/auth/login', 'en')).toBe(false)
  })

  it('не путает путь с похожим префиксом', () => {
    expect(isAuthPath('/en/authors', 'en')).toBe(false)
  })
})
