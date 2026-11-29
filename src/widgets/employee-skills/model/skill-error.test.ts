import { errorKey } from '@/widgets/employee-skills/model/skill-error'

describe('errorKey', () => {
  it.each(['required', 'duplicate', 'forbidden', 'generic'] as const)(
    'содержит ключ перевода для ошибки %s',
    (error) => {
      expect(errorKey[error]).toMatch(/^skills\.error/)
    },
  )
})
