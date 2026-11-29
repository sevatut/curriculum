import { render, screen } from '@testing-library/react'

import { AuthPage } from '@/features/auth/ui/auth-page'

describe('AuthPage', () => {
  it('показывает заголовок, подзаголовок и содержимое', () => {
    render(
      <AuthPage title="Вход" subtitle="Введите данные">
        <form aria-label="форма" />
      </AuthPage>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Вход' })).toBeInTheDocument()
    expect(screen.getByText('Введите данные')).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'форма' })).toBeInTheDocument()
  })
})
