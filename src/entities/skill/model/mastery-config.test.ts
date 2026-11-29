import { masteryLevels } from '@/entities/skill/model/mastery'
import { masteryConfig } from '@/entities/skill/model/mastery-config'

describe('masteryConfig', () => {
  it('содержит настройки для каждого уровня мастерства', () => {
    expect(Object.keys(masteryConfig).sort()).toEqual([...masteryLevels].sort())
  })

  it('прогресс строго растёт от Novice к Master и заканчивается 100%', () => {
    const progress = masteryLevels.map((level) => masteryConfig[level].progress)

    expect(progress).toEqual([...progress].sort((a, b) => a - b))
    expect(new Set(progress).size).toBe(progress.length)
    expect(progress.at(-1)).toBe(100)
  })

  it('у каждого уровня заданы CSS-классы', () => {
    masteryLevels.forEach((level) => {
      expect(masteryConfig[level].bgClass).toBeTruthy()
      expect(masteryConfig[level].barClass).toBeTruthy()
    })
  })
})
