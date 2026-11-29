import { z } from 'zod'

import { formErrorCode } from '@/shared/validation/fields'
import { parseFormData, readFormData } from '@/shared/validation/parse-form'

const schema = z.object({
  email: z.string().min(1, { error: formErrorCode.required }).email({
    error: formErrorCode.invalidEmail,
  }),
  password: z.string().min(8, { error: formErrorCode.weakPassword }),
})

function form(values: Record<string, string>) {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}

describe('parseFormData', () => {
  it('возвращает данные при валидной форме', () => {
    const result = parseFormData(
      schema,
      form({ email: 'a@b.co', password: '12345678' }),
    )

    expect(result).toEqual({
      success: true,
      data: { email: 'a@b.co', password: '12345678' },
    })
  })

  it('игнорирует поля, которых нет в схеме', () => {
    const result = parseFormData(
      schema,
      form({ email: 'a@b.co', password: '12345678', extra: 'x' }),
    )

    expect(result).toEqual({
      success: true,
      data: { email: 'a@b.co', password: '12345678' },
    })
  })

  it('отсутствующее поле считается пустой строкой (required)', () => {
    const result = parseFormData(schema, form({ password: '12345678' }))

    expect(result).toEqual({ success: false, formError: formErrorCode.required })
  })

  it('файл вместо строки считается пустой строкой', () => {
    const data = form({ password: '12345678' })
    data.set('email', new File(['x'], 'x.txt'))

    expect(parseFormData(schema, data)).toEqual({
      success: false,
      formError: formErrorCode.required,
    })
  })

  it('выбирает ошибку по приоритету: required > invalidEmail > weakPassword', () => {
    expect(parseFormData(schema, form({ email: 'bad', password: '1' }))).toEqual({
      success: false,
      formError: formErrorCode.invalidEmail,
    })
    expect(parseFormData(schema, form({ email: '', password: '1' }))).toEqual({
      success: false,
      formError: formErrorCode.required,
    })
  })

  it('возвращает weakPassword, если это единственная ошибка', () => {
    expect(parseFormData(schema, form({ email: 'a@b.co', password: '1' }))).toEqual({
      success: false,
      formError: formErrorCode.weakPassword,
    })
  })

  it('для неизвестного кода возвращает первое сообщение', () => {
    const custom = z.object({ name: z.string().min(2, { error: 'tooShort' }) })

    expect(parseFormData(custom, form({ name: 'a' }))).toEqual({
      success: false,
      formError: 'tooShort',
    })
  })
})

describe('readFormData', () => {
  it('возвращает данные при валидной форме', () => {
    expect(
      readFormData(schema, form({ email: 'a@b.co', password: '12345678' })),
    ).toEqual({
      email: 'a@b.co',
      password: '12345678',
    })
  })

  it('бросает исключение при невалидной форме', () => {
    expect(() => readFormData(schema, form({ email: 'x', password: '1' }))).toThrow()
  })
})
