import {
  avatarError,
  avatarErrorKey,
} from '@/features/user/change-avatar/model/avatar-error'

describe('avatarErrorKey', () => {
  it('содержит ключ перевода для каждой ошибки', () => {
    Object.values(avatarError).forEach((error) => {
      expect(avatarErrorKey[error]).toMatch(/^profile\.errorAvatar/)
    })
  })
})
