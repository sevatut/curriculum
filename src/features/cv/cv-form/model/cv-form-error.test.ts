import {
  cvFormError,
  cvFormErrorKey,
  cvFormParseError,
} from '@/features/cv/cv-form/model/cv-form-error'

describe('cvFormParseError', () => {
  it('required остаётся required', () => {
    expect(cvFormParseError('required')).toBe(cvFormError.required)
  })

  it('любой другой код превращается в generic', () => {
    expect(cvFormParseError('invalidEmail')).toBe(cvFormError.generic)
    expect(cvFormParseError('')).toBe(cvFormError.generic)
  })
})

describe('cvFormErrorKey', () => {
  it('содержит ключ перевода для каждой ошибки', () => {
    Object.values(cvFormError).forEach((error) => {
      expect(cvFormErrorKey[error]).toMatch(/^cvForm\.error/)
    })
  })
})
