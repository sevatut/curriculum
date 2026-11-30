import type { Proficiency } from '@/entities/language/model/proficiency'

export function proficiencyLabel(t: (key: string) => string, level: Proficiency) {
  return level === 'Native' ? t('languages.levels.Native') : level
}
