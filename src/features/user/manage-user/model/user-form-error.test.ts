import {
  userFormError,
  userFormErrorKey,
  userFormParseError,
} from '@/features/user/manage-user/model/user-form-error'

describe('userFormParseError', () => {
  it('invalidEmail и weakPassword сохраняются', () => {
    expect(userFormParseError('invalidEmail')).toBe(userFormError.invalidEmail)
    expect(userFormParseError('weakPassword')).toBe(userFormError.weakPassword)
  })

  it('любой другой код превращается в required', () => {
    expect(userFormParseError('required')).toBe(userFormError.required)
    expect(userFormParseError('something')).toBe(userFormError.required)
  })
})

describe('userFormErrorKey', () => {
  it('содержит ключ перевода для каждой ошибки', () => {
    Object.values(userFormError).forEach((error) => {
      expect(userFormErrorKey[error]).toMatch(/^userForm\.error/)
    })
  })
})
