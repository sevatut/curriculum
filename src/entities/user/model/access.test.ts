import {
  canDeleteUser,
  canEditProfile,
  isAdmin,
  type Actor,
} from '@/entities/user/model/access'

const admin: Actor = { id: 'a1', role: 'Admin' }
const employee: Actor = { id: 'e1', role: 'Employee' }

describe('isAdmin', () => {
  it('true только для роли Admin', () => {
    expect(isAdmin(admin)).toBe(true)
    expect(isAdmin(employee)).toBe(false)
  })

  it('false для неавторизованного пользователя', () => {
    expect(isAdmin(null)).toBe(false)
  })
})

describe('canEditProfile', () => {
  it('админ может редактировать любой профиль', () => {
    expect(canEditProfile(admin, 'someone-else')).toBe(true)
  })

  it('сотрудник может редактировать только свой профиль', () => {
    expect(canEditProfile(employee, 'e1')).toBe(true)
    expect(canEditProfile(employee, 'other')).toBe(false)
  })

  it('без авторизации редактировать нельзя', () => {
    expect(canEditProfile(null, 'e1')).toBe(false)
  })
})

describe('canDeleteUser', () => {
  it('админ может удалить другого пользователя', () => {
    expect(canDeleteUser(admin, 'e1')).toBe(true)
  })

  it('админ не может удалить самого себя', () => {
    expect(canDeleteUser(admin, 'a1')).toBe(false)
  })

  it('сотрудник не может удалять пользователей, даже себя', () => {
    expect(canDeleteUser(employee, 'e1')).toBe(false)
    expect(canDeleteUser(employee, 'other')).toBe(false)
  })

  it('без авторизации удалять нельзя', () => {
    expect(canDeleteUser(null, 'e1')).toBe(false)
  })
})
