import { CombinedGraphQLErrors } from '@apollo/client/errors'

import {
  isEmailTakenError,
  isInvalidCredentialsError,
} from '@/shared/api/graphql-errors'

function graphQLError(...messages: string[]) {
  return new CombinedGraphQLErrors({
    data: null,
    errors: messages.map((message) => ({ message })),
  })
}

describe('isEmailTakenError', () => {
  it('true для нарушения уникальности email', () => {
    expect(
      isEmailTakenError(
        graphQLError('Unique constraint failed on the fields: (`email`)'),
      ),
    ).toBe(true)
  })

  it('false, если ограничение относится не к email', () => {
    expect(isEmailTakenError(graphQLError('Unique constraint failed on name'))).toBe(
      false,
    )
  })

  it('false для обычной ошибки и не-ошибок', () => {
    expect(isEmailTakenError(new Error('email unique constraint failed'))).toBe(false)
    expect(isEmailTakenError(null)).toBe(false)
    expect(isEmailTakenError(undefined)).toBe(false)
  })
})

describe('isInvalidCredentialsError', () => {
  it.each(['Пользователь с таким email не найден', 'Неверный пароль'])(
    'true для сообщения "%s"',
    (message) => {
      expect(isInvalidCredentialsError(graphQLError(message))).toBe(true)
    },
  )

  it('true, если нужное сообщение среди нескольких', () => {
    expect(
      isInvalidCredentialsError(graphQLError('Что-то ещё', 'Неверный пароль')),
    ).toBe(true)
  })

  it('false для других сообщений и не-GraphQL ошибок', () => {
    expect(isInvalidCredentialsError(graphQLError('Internal error'))).toBe(false)
    expect(isInvalidCredentialsError(new Error('Неверный пароль'))).toBe(false)
  })
})
