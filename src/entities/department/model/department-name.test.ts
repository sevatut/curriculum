import { departmentDisplayName } from '@/entities/department/model/department-name'

describe('departmentDisplayName', () => {
  it('берёт короткое название из скобок в конце', () => {
    expect(departmentDisplayName('Отдел разработки (DEV)')).toBe('DEV')
  })

  it('обрезает пробелы вокруг названия в скобках и после них', () => {
    expect(departmentDisplayName('Отдел ( QA )  ')).toBe('QA')
  })

  it('без скобок возвращает обрезанное имя', () => {
    expect(departmentDisplayName('  Бухгалтерия ')).toBe('Бухгалтерия')
  })

  it('скобки не в конце строки игнорируются', () => {
    expect(departmentDisplayName('Отдел (DEV) разработки')).toBe(
      'Отдел (DEV) разработки',
    )
  })

  it('пустые скобки не дают пустого результата', () => {
    expect(departmentDisplayName('Отдел ( )')).toBe('Отдел ( )')
  })
})
