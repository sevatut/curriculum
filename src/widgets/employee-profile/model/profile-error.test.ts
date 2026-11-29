import {
  errorKey,
  profileFormError,
} from '@/widgets/employee-profile/model/profile-error'

describe('errorKey', () => {
  it('содержит ключ перевода для каждой ошибки профиля', () => {
    Object.values(profileFormError).forEach((error) => {
      expect(errorKey[error]).toMatch(/^profile\.error/)
    })
  })
})
