import {
  deleteCvError,
  deleteCvErrorKey,
} from '@/features/cv/delete-cv/model/delete-cv-error'

describe('deleteCvErrorKey', () => {
  it('содержит ключ перевода для каждой ошибки', () => {
    Object.values(deleteCvError).forEach((error) => {
      expect(deleteCvErrorKey[error]).toMatch(/^deleteCv\.error/)
    })
  })
})
