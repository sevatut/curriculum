import {
  deleteUserError,
  deleteUserErrorKey,
} from '@/features/user/delete-user/model/delete-user-error'

describe('deleteUserErrorKey', () => {
  it('содержит ключ перевода для каждой ошибки', () => {
    Object.values(deleteUserError).forEach((error) => {
      expect(deleteUserErrorKey[error]).toMatch(/^deleteUser\.error/)
    })
  })
})
