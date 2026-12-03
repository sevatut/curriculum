import { render, screen } from '@testing-library/react'

import { SidebarUser } from '@/widgets/app-sidebar/ui/sidebar-user'

vi.mock('@/features/auth/logout/api/logout-action', () => ({
  logoutAction: vi.fn(),
}))

describe('SidebarUser', () => {
  it('показывает имя и ссылку на профиль пользователя', () => {
    render(<SidebarUser name="Анна Иванова" avatar="" lng="en" userId="u1" />)

    const link = screen.getByRole('link', { name: 'Анна Иванова' })
    expect(link).toHaveAttribute('href', '/en/employees/u1/profile')
  })

  it('использует язык в ссылке на профиль', () => {
    render(<SidebarUser name="Анна" avatar="" lng="ru" userId="u1" />)

    expect(screen.getByRole('link')).toHaveAttribute('href', '/ru/employees/u1/profile')
  })

  it('без аватара показывает инициал', () => {
    render(<SidebarUser name="Анна Иванова" avatar="" lng="en" userId="u1" />)

    expect(screen.getByText('А')).toBeInTheDocument()
  })

  it('с аватаром показывает изображение', () => {
    const { container } = render(
      <SidebarUser name="Анна" avatar="https://x.test/a.png" lng="en" userId="u1" />,
    )

    expect(container.querySelector('img')).toBeInTheDocument()
  })

  it('без userId имя показывается без ссылки', () => {
    render(<SidebarUser name="Гость" avatar="" lng="en" userId="" />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Гость', { selector: '.sr-only' })).toBeInTheDocument()
  })

  it('содержит кнопку выхода', () => {
    render(<SidebarUser name="Анна" avatar="" lng="en" userId="u1" />)

    expect(screen.getByRole('button', { name: 'logout' })).toBeInTheDocument()
  })
})
