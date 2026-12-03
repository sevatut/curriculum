import { render, screen } from '@testing-library/react'

import { SidebarProvider } from '@/shared/ui/sidebar'
import { TooltipProvider } from '@/shared/ui/tooltip'
import { SidebarNav } from '@/widgets/app-sidebar/ui/sidebar-nav'

const mocks = vi.hoisted(() => ({ pathname: '/en/employees' }))

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
}))

function renderNav(lng = 'en') {
  return render(
    <TooltipProvider>
      <SidebarProvider>
        <SidebarNav lng={lng} />
      </SidebarProvider>
    </TooltipProvider>,
  )
}

describe('SidebarNav', () => {
  it('рендерит ссылку на каждый раздел', () => {
    renderNav()

    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual([
      '/en/employees',
      '/en/skills',
      '/en/languages',
      '/en/cvs',
      '/en/settings',
    ])
    expect(screen.getByRole('link', { name: 'nav.cvs' })).toBeInTheDocument()
  })

  it('использует язык в ссылках', () => {
    renderNav('ru')

    expect(screen.getByRole('link', { name: 'nav.skills' })).toHaveAttribute(
      'href',
      '/ru/skills',
    )
  })

  it('каждый пункт содержит декоративную иконку', () => {
    const { container } = renderNav()

    expect(container.querySelectorAll('a svg[aria-hidden="true"]')).toHaveLength(5)
  })

  it('на странице раздела активен только его пункт', () => {
    mocks.pathname = '/en/employees'
    renderNav()

    const active = screen
      .getAllByRole('link')
      .filter((link) => link.hasAttribute('data-active'))
    expect(active.map((link) => link.getAttribute('href'))).toEqual(['/en/employees'])
  })

  it('на вложенной странице раздел остаётся активным', () => {
    mocks.pathname = '/en/cvs/42/details'
    renderNav()

    expect(screen.getByRole('link', { name: 'nav.cvs' })).toHaveAttribute('data-active')
    expect(screen.getByRole('link', { name: 'nav.employees' })).not.toHaveAttribute(
      'data-active',
    )
  })

  it('раздел с похожим префиксом не считается активным', () => {
    mocks.pathname = '/en/cvsarchive'
    renderNav()

    expect(screen.getByRole('link', { name: 'nav.cvs' })).not.toHaveAttribute(
      'data-active',
    )
  })

  it('на главной активных пунктов нет', () => {
    mocks.pathname = '/en'
    renderNav()

    screen
      .getAllByRole('link')
      .forEach((link) => expect(link).not.toHaveAttribute('data-active'))
  })
})
