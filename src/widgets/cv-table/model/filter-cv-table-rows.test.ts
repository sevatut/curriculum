import type { CvTableRow } from '@/widgets/cv-table/model/cv-table-row'
import { filterCvTableRows } from '@/widgets/cv-table/model/filter-cv-table-rows'

const row = (id: string, name: string, description = ''): CvTableRow => ({
  id,
  name,
  description,
  education: '',
  employee: '',
  userId: 'u',
})

const rows = [
  row('1', 'Frontend Developer', 'React и TypeScript'),
  row('2', 'Backend Developer', 'Node.js'),
  row('3', 'Дизайнер', 'Figma'),
]

const ids = (result: readonly CvTableRow[]) => result.map((item) => item.id)

describe('filterCvTableRows', () => {
  it('пустой запрос возвращает все строки (тот же массив)', () => {
    expect(filterCvTableRows(rows, '', 'en')).toBe(rows)
  })

  it('запрос из одних пробелов считается пустым', () => {
    expect(filterCvTableRows(rows, '   ', 'en')).toBe(rows)
  })

  it('ищет по названию без учёта регистра', () => {
    expect(ids(filterCvTableRows(rows, 'FRONTEND', 'en'))).toEqual(['1'])
  })

  it('ищет по описанию', () => {
    expect(ids(filterCvTableRows(rows, 'node', 'en'))).toEqual(['2'])
  })

  it('ищет подстроку и обрезает пробелы вокруг запроса', () => {
    expect(ids(filterCvTableRows(rows, '  developer ', 'en'))).toEqual(['1', '2'])
  })

  it('работает с кириллицей и локалью ru', () => {
    expect(ids(filterCvTableRows(rows, 'ДИЗАЙН', 'ru'))).toEqual(['3'])
  })

  it('если ничего не найдено, возвращает пустой список', () => {
    expect(filterCvTableRows(rows, 'zzz', 'en')).toEqual([])
  })

  it('не ищет по другим полям (education, employee)', () => {
    const data = [{ ...row('1', 'A'), education: 'MIT', employee: 'a@b.co' }]

    expect(filterCvTableRows(data, 'mit', 'en')).toEqual([])
    expect(filterCvTableRows(data, 'a@b.co', 'en')).toEqual([])
  })
})
