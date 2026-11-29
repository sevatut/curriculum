import { canManageCv } from '@/entities/cv/model/access'

describe('canManageCv', () => {
  it('админ управляет любым резюме', () => {
    expect(canManageCv({ id: 'a', role: 'Admin' }, 'other')).toBe(true)
  })

  it('владелец управляет своим резюме', () => {
    expect(canManageCv({ id: 'e1', role: 'Employee' }, 'e1')).toBe(true)
  })

  it('чужое резюме сотрудник менять не может', () => {
    expect(canManageCv({ id: 'e1', role: 'Employee' }, 'e2')).toBe(false)
  })

  it('без авторизации управлять нельзя', () => {
    expect(canManageCv(null, 'e1')).toBe(false)
  })
})
