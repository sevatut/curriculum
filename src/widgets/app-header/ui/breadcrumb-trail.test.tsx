import { render, screen } from '@testing-library/react'

import { BreadcrumbTrail } from '@/widgets/app-header/ui/breadcrumb-trail'

describe('BreadcrumbTrail', () => {
  it('рендерит nav с переданной подписью', () => {
    render(<BreadcrumbTrail items={[{ label: 'Главная' }]} label="Хлебные крошки" />)

    expect(
      screen.getByRole('navigation', { name: 'Хлебные крошки' }),
    ).toBeInTheDocument()
  })

  it('крошка без href — текущая страница, а не ссылка', () => {
    render(<BreadcrumbTrail items={[{ label: 'Главная' }]} label="x" />)

    const page = screen.getByText('Главная')
    expect(page).toHaveAttribute('aria-current', 'page')
    expect(page.tagName).toBe('SPAN')
    expect(page.closest('a')).toBeNull()
  })

  it('крошка с href — ссылка', () => {
    render(
      <BreadcrumbTrail
        items={[{ label: 'Сотрудники', href: '/en/employees' }]}
        label="x"
      />,
    )

    expect(screen.getByRole('link', { name: 'Сотрудники' })).toHaveAttribute(
      'href',
      '/en/employees',
    )
  })

  it('между крошками есть разделители, перед первой — нет', () => {
    const { container } = render(
      <BreadcrumbTrail
        items={[
          { label: 'Сотрудники', href: '/en/employees' },
          { label: 'Анна', href: '/en/employees/1' },
          { label: 'Профиль', href: '/en/employees/1/profile' },
        ]}
        label="x"
      />,
    )

    expect(
      container.querySelectorAll('[data-slot="breadcrumb-separator"]'),
    ).toHaveLength(2)
    expect(container.querySelector('ol')?.firstElementChild).toHaveAttribute(
      'data-slot',
      'breadcrumb-item',
    )
  })

  it('при трёх крошках последняя (вкладка) — не ссылка, основная — предпоследняя', () => {
    render(
      <BreadcrumbTrail
        items={[
          { label: 'Сотрудники', href: '/en/employees' },
          { label: 'Анна', href: '/en/employees/1' },
          { label: 'Профиль', href: '/en/employees/1/profile' },
        ]}
        label="x"
      />,
    )

    expect(screen.getByText('Профиль')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Анна' })).toHaveClass('text-primary')
    expect(screen.getByRole('link', { name: 'Сотрудники' })).not.toHaveClass(
      'text-primary',
    )
  })

  it('пустой список даёт пустую навигацию', () => {
    render(<BreadcrumbTrail items={[]} label="x" />)

    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })
})
