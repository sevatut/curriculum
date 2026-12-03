import { addSkillSchema } from '@/widgets/employee-skills/model/skill-form'

const valid = { name: 'React', categoryId: 'c1', mastery: 'Expert' }

describe('addSkillSchema', () => {
  it('принимает корректные данные и обрезает пробелы', () => {
    expect(
      addSkillSchema.parse({ ...valid, name: ' React ', categoryId: ' c1 ' }),
    ).toEqual(valid)
  })

  it.each(['Novice', 'Advanced', 'Competent', 'Expert', 'Master'])(
    'принимает уровень %s',
    (mastery) => {
      expect(addSkillSchema.safeParse({ ...valid, mastery }).success).toBe(true)
    },
  )

  it.each(['name', 'categoryId'] as const)('пустое поле %s даёт required', (field) => {
    const result = addSkillSchema.safeParse({ ...valid, [field]: '  ' })

    expect(result.error?.issues[0].message).toBe('required')
  })

  it('неизвестный уровень даёт required', () => {
    const result = addSkillSchema.safeParse({ ...valid, mastery: 'God' })

    expect(result.error?.issues[0].message).toBe('required')
  })
})
