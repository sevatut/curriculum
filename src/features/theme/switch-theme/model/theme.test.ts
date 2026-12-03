import { parseTheme, themeCookieName, themeMode } from '@/features/theme/switch-theme'
import { nextTheme as nextThemeFromModel } from '@/features/theme/switch-theme/model/theme'

describe('parseTheme', () => {
  it('dark даёт dark', () => {
    expect(parseTheme('dark')).toBe(themeMode.dark)
  })

  it.each([undefined, '', 'light', 'blue', 'DARK'])(
    'значение %j даёт light по умолчанию',
    (value) => {
      expect(parseTheme(value)).toBe(themeMode.light)
    },
  )
})

describe('nextTheme', () => {
  it('переключает light ↔ dark', () => {
    expect(nextThemeFromModel('light')).toBe('dark')
    expect(nextThemeFromModel('dark')).toBe('light')
  })
})

describe('themeCookieName', () => {
  it('равно "theme"', () => {
    expect(themeCookieName).toBe('theme')
  })
})
