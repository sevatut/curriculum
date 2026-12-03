import {
  cvDetailsSchema,
  isCvDetailsChanged,
  readCvDetailsForm,
} from '@/features/cv/cv-form/model/cv-form'

function form(values: Record<string, string>) {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}

describe('readCvDetailsForm', () => {
  it('читает три поля формы как есть (без trim)', () => {
    expect(
      readCvDetailsForm(form({ name: ' CV ', education: 'MIT', description: 'Текст' })),
    ).toEqual({ name: ' CV ', education: 'MIT', description: 'Текст' })
  })

  it('отсутствующие поля становятся пустыми строками', () => {
    expect(readCvDetailsForm(form({ name: 'CV' }))).toEqual({
      name: 'CV',
      education: '',
      description: '',
    })
  })
})

describe('isCvDetailsChanged', () => {
  const initial = { name: 'CV', education: 'MIT', description: 'Текст' }

  it('false, если значения совпадают', () => {
    expect(isCvDetailsChanged({ ...initial }, initial)).toBe(false)
  })

  it.each(['name', 'education', 'description'] as const)(
    'true, если изменилось поле %s',
    (field) => {
      expect(isCvDetailsChanged({ ...initial, [field]: 'другое' }, initial)).toBe(true)
    },
  )
})

describe('cvDetailsSchema', () => {
  it('требует непустое имя и обрезает пробелы', () => {
    expect(
      cvDetailsSchema.parse({ name: ' CV ', education: '', description: '' }).name,
    ).toBe('CV')
    expect(
      cvDetailsSchema.safeParse({ name: '  ', education: '', description: '' }).success,
    ).toBe(false)
  })

  it('education и description могут быть пустыми', () => {
    expect(
      cvDetailsSchema.safeParse({ name: 'CV', education: '', description: '' }).success,
    ).toBe(true)
  })
})
