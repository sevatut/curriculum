import { render, screen } from '@testing-library/react'

import { AppBreadcrumbs } from '@/widgets/app-header/ui/app-breadcrumbs'
import {
  BreadcrumbProvider,
  useBreadcrumbs,
} from '@/widgets/app-header/ui/breadcrumb-context'

const mocks = vi.hoisted(() => ({ pathname: '/en/employees' }))

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
}))

function SetCustom() {
  const { setItems } = useBreadcrumbs()
  return <button onClick={() => setItems([{ label: 'Свои' }])}>задать</button>
}

describe('AppBreadcrumbs', () => {
  it('строит крошки из пути и подписывает навигацию', () => {
    mocks.pathname = '/en/employees'
    render(
      <BreadcrumbProvider>
        <AppBreadcrumbs lng="en" />
      </BreadcrumbProvider>,
    )

    expect(
      screen.getByRole('navigation', { name: 'breadcrumb.label' }),
    ).toBeInTheDocument()
    expect(screen.getByText('nav.employees')).toBeInTheDocument()
  })

  it('на главной показывает заголовок главной страницы', () => {
    mocks.pathname = '/en'
    render(
      <BreadcrumbProvider>
        <AppBreadcrumbs lng="en" />
      </BreadcrumbProvider>,
    )

    expect(screen.getByText('title')).toBeInTheDocument()
  })

  it('на вложенной странице раздел — ссылка на список', () => {
    mocks.pathname = '/en/cvs/7/details'
    render(
      <BreadcrumbProvider>
        <AppBreadcrumbs lng="en" />
      </BreadcrumbProvider>,
    )

    expect(screen.getByRole('link', { name: 'nav.cvs' })).toHaveAttribute(
      'href',
      '/en/cvs',
    )
  })

  it('кастомные крошки из контекста приоритетнее крошек по пути', async () => {
    mocks.pathname = '/en/employees'
    const { default: userEvent } = await import('@testing-library/user-event')
    render(
      <BreadcrumbProvider>
        <SetCustom />
        <AppBreadcrumbs lng="en" />
      </BreadcrumbProvider>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'задать' }))

    expect(screen.getByText('Свои')).toBeInTheDocument()
    expect(screen.queryByText('nav.employees')).not.toBeInTheDocument()
  })
})
