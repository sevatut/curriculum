import { proficiencyLevels } from '@/entities/language/model/proficiency'
import { proficiencyConfig } from '@/entities/language/model/proficiency-config'

describe('proficiencyConfig', () => {
  it('содержит класс цвета для каждого уровня владения', () => {
    expect(Object.keys(proficiencyConfig).sort()).toEqual([...proficiencyLevels].sort())
    proficiencyLevels.forEach((level) => {
      expect(proficiencyConfig[level]).toMatch(/^text-/)
    })
  })

  it('уровни идут от A1 до Native', () => {
    expect(proficiencyLevels[0]).toBe('A1')
    expect(proficiencyLevels.at(-1)).toBe('Native')
  })
})
