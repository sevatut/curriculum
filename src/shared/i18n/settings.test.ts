import {
  defaultLocale,
  isLocale,
  resolveLocale,
  supportedLngs,
} from '@/shared/i18n/settings'

describe('i18n settings', () => {
  it('поддерживает en и ru, язык по умолчанию входит в список', () => {
    expect(supportedLngs).toEqual(['en', 'ru'])
    expect(supportedLngs).toContain(defaultLocale)
  })

  it('isLocale отличает поддерживаемые языки от остальных', () => {
    expect(isLocale('ru')).toBe(true)
    expect(isLocale('de')).toBe(false)
    expect(isLocale('')).toBe(false)
  })

  it('resolveLocale возвращает язык по умолчанию для неизвестного значения', () => {
    expect(resolveLocale('ru')).toBe('ru')
    expect(resolveLocale('fr')).toBe(defaultLocale)
  })
})
