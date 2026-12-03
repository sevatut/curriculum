import { normalizeSkillName } from '@/widgets/employee-skills/model/skill-name'

describe('normalizeSkillName', () => {
  it('приводит к нижнему регистру и обрезает пробелы', () => {
    expect(normalizeSkillName('  TypeScript ')).toBe('typescript')
  })

  it('пустая строка остаётся пустой', () => {
    expect(normalizeSkillName('  ')).toBe('')
  })
})
