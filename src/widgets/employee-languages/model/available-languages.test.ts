import type { Language, ProfileLanguage } from '@/entities/language/model/language'
import { availableLanguages } from '@/widgets/employee-languages/model/available-languages'

const lang = (id: string, name: string): Language => ({
  id,
  name,
  native_name: name,
  iso2: id,
})
const owned = (id: string, name: string): ProfileLanguage => ({
  id,
  name,
  proficiency: 'B2',
})

const catalog = [lang('en', 'English'), lang('ru', 'Russian'), lang('de', 'German')]

describe('availableLanguages', () => {
  it('без своих языков возвращает весь каталог', () => {
    expect(availableLanguages(catalog, [])).toEqual(catalog)
  })

  it('исключает языки, которые уже есть у сотрудника', () => {
    expect(
      availableLanguages(catalog, [owned('1', 'Russian')]).map((l) => l.id),
    ).toEqual(['en', 'de'])
  })

  it('сравнивает названия без учёта регистра и пробелов по краям', () => {
    expect(
      availableLanguages(catalog, [owned('1', '  english '), owned('2', 'GERMAN')]).map(
        (l) => l.id,
      ),
    ).toEqual(['ru'])
  })

  it('если все языки уже есть, возвращает пустой список', () => {
    expect(
      availableLanguages(catalog, [
        owned('1', 'English'),
        owned('2', 'Russian'),
        owned('3', 'German'),
      ]),
    ).toEqual([])
  })

  it('игнорирует языки сотрудника, которых нет в каталоге', () => {
    expect(availableLanguages(catalog, [owned('1', 'Klingon')])).toEqual(catalog)
  })

  it('не мутирует каталог', () => {
    const copy = [...catalog]
    availableLanguages(catalog, [owned('1', 'English')])

    expect(catalog).toEqual(copy)
  })
})
