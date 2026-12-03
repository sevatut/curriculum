import { normalizeLanguageName } from '@/widgets/employee-languages/model/language-name'

describe('normalizeLanguageName', () => {
  it('приводит к нижнему регистру и обрезает пробелы', () => {
    expect(normalizeLanguageName('  English ')).toBe('english')
    expect(normalizeLanguageName('РУССКИЙ')).toBe('русский')
  })

  it('пустая строка остаётся пустой', () => {
    expect(normalizeLanguageName('   ')).toBe('')
  })
})
