import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { AppSidebarLayout } from '@/widgets/app-sidebar'

vi.mock('next/navigation', () => ({
  usePathname: () => '/en/skills',
}))

vi.mock('@/features/auth/logout/api/logout-action', () => ({
  logoutAction: vi.fn(),
}))

function renderLayout() {
  return render(
    <AppSidebarLayout lng="en" userId="u1" userName="Анна Иванова" userAvatar="">
      <p>Содержимое страницы</p>
    </AppSidebarLayout>,
  )
}

describe('AppSidebarLayout', () => {
  it('рендерит содержимое страницы в основной области', () => {
    renderLayout()

    expect(screen.getByRole('main')).toHaveTextContent('Содержимое страницы')
  })

  it('показывает навигацию по разделам с активным текущим', () => {
    renderLayout()

    expect(screen.getAllByRole('link', { name: /^nav\./ })).toHaveLength(5)
    expect(screen.getByRole('link', { name: 'nav.skills' })).toHaveAttribute(
      'data-active',
    )
  })

  it('показывает профиль пользователя и кнопку выхода', () => {
    renderLayout()

    expect(screen.getByRole('link', { name: 'Анна Иванова' })).toHaveAttribute(
      'href',
      '/en/employees/u1/profile',
    )
    expect(screen.getByRole('button', { name: 'logout' })).toBeInTheDocument()
  })

  it('кнопка сворачивания меняет состояние сайдбара', async () => {
    const { container } = renderLayout()
    const sidebar = container.querySelector('[data-slot="sidebar"]')
    expect(sidebar).toHaveAttribute('data-state', 'expanded')

    await userEvent.click(screen.getByRole('button', { name: 'nav.collapse' }))

    expect(sidebar).toHaveAttribute('data-state', 'collapsed')
  })

  it('содержит мобильный триггер сайдбара', () => {
    renderLayout()

    expect(
      screen.getByRole('button', { name: 'Переключить сайдбар' }),
    ).toBeInTheDocument()
  })
})
