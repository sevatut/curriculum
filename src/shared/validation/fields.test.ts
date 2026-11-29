import {
  emailSchema,
  formErrorCode,
  newPasswordSchema,
  optionalTextSchema,
  passwordSchema,
  personNameSchema,
} from '@/shared/validation/fields'

function firstMessage(result: {
  success: boolean
  error?: { issues: { message: string }[] }
}) {
  return result.error?.issues[0]?.message
}

describe('emailSchema', () => {
  it('принимает корректный email и обрезает пробелы', () => {
    expect(emailSchema.parse('  user@example.com ')).toBe('user@example.com')
  })

  it('пустое значение даёт required', () => {
    expect(firstMessage(emailSchema.safeParse('   '))).toBe(formErrorCode.required)
  })

  it.each(['user', 'user@', '@example.com', 'user@example', 'us er@example.com'])(
    'некорректный email "%s" даёт invalidEmail',
    (value) => {
      expect(firstMessage(emailSchema.safeParse(value))).toBe(
        formErrorCode.invalidEmail,
      )
    },
  )
})

describe('passwordSchema', () => {
  it('принимает любой непустой пароль', () => {
    expect(passwordSchema.safeParse('a').success).toBe(true)
  })

  it('пустой пароль даёт required', () => {
    expect(firstMessage(passwordSchema.safeParse(''))).toBe(formErrorCode.required)
  })
})

describe('newPasswordSchema', () => {
  it('принимает пароль из 8 символов', () => {
    expect(newPasswordSchema.safeParse('12345678').success).toBe(true)
  })

  it('короткий пароль даёт weakPassword', () => {
    expect(firstMessage(newPasswordSchema.safeParse('1234567'))).toBe(
      formErrorCode.weakPassword,
    )
  })

  it('пустой пароль даёт required', () => {
    expect(
      newPasswordSchema.safeParse('').error?.issues.map((issue) => issue.message),
    ).toContain(formErrorCode.required)
  })
})

describe('personNameSchema', () => {
  it('обрезает пробелы', () => {
    expect(personNameSchema.parse('  Anna ')).toBe('Anna')
  })

  it('имя из одних пробелов даёт required', () => {
    expect(firstMessage(personNameSchema.safeParse('   '))).toBe(formErrorCode.required)
  })
})

describe('optionalTextSchema', () => {
  it('принимает пустую строку', () => {
    expect(optionalTextSchema.safeParse('').success).toBe(true)
  })
})
