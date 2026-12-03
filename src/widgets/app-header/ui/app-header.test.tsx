import { render, screen } from '@testing-library/react'

import { AppHeader, BreadcrumbProvider } from '@/widgets/app-header'

vi.mock('next/navigation', () => ({
  usePathname: () => '/ru/skills',
  useSelectedLayoutSegment: () => null,
}))

describe('AppHeader', () => {
  it('рендерит <header> с крошками текущего раздела', () => {
    render(
      <BreadcrumbProvider>
        <AppHeader lng="ru" />
      </BreadcrumbProvider>,
    )

    const header = screen.getByRole('banner')
    expect(header).toContainElement(
      screen.getByRole('navigation', { name: 'breadcrumb.label' }),
    )
    expect(screen.getByText('nav.skills')).toBeInTheDocument()
  })
})
