import { render, screen } from '@testing-library/react'

import { PageTabs } from '@/shared/ui/page-tabs'
import type { PageTab } from '@/shared/ui/page-tabs'

const mocks = vi.hoisted(() => ({ segment: null as string | null }))

vi.mock('next/navigation', () => ({
  useSelectedLayoutSegment: () => mocks.segment,
}))

const tabs: PageTab[] = [
  { href: '/en/cvs/1/details', label: 'Детали', segment: 'details' },
  { href: '/en/cvs/1/skills', label: 'Навыки', segment: 'skills' },
]

describe('PageTabs', () => {
  beforeEach(() => {
    mocks.segment = null
  })

  it('рендерит навигацию с подписью и ссылками-вкладками', () => {
    render(
      <PageTabs tabs={tabs} label="Разделы резюме">
        <div>Содержимое</div>
      </PageTabs>,
    )

    expect(
      screen.getByRole('navigation', { name: 'Разделы резюме' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Детали' })).toHaveAttribute(
      'href',
      '/en/cvs/1/details',
    )
    expect(screen.getByRole('link', { name: 'Навыки' })).toHaveAttribute(
      'href',
      '/en/cvs/1/skills',
    )
  })

  it('рендерит children под вкладками', () => {
    render(
      <PageTabs tabs={tabs} label="Разделы">
        <div>Содержимое</div>
      </PageTabs>,
    )

    expect(screen.getByText('Содержимое')).toBeInTheDocument()
  })

  it('помечает активную вкладку по сегменту aria-current="page"', () => {
    mocks.segment = 'skills'
    render(
      <PageTabs tabs={tabs} label="Разделы">
        {null}
      </PageTabs>,
    )

    expect(screen.getByRole('link', { name: 'Навыки' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Детали' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('вкладка с segment=null активна на корневом маршруте', () => {
    mocks.segment = null
    render(
      <PageTabs
        tabs={[{ href: '/en/x', label: 'Главная', segment: null }, ...tabs]}
        label="Разделы"
      >
        {null}
      </PageTabs>,
    )

    expect(screen.getByRole('link', { name: 'Главная' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('без активного сегмента ни одна вкладка не активна', () => {
    mocks.segment = 'unknown'
    render(
      <PageTabs tabs={tabs} label="Разделы">
        {null}
      </PageTabs>,
    )

    screen.getAllByRole('link').forEach((link) => {
      expect(link).not.toHaveAttribute('aria-current')
    })
  })

  it('centered и className влияют на классы', () => {
    const { container } = render(
      <PageTabs tabs={tabs} label="Разделы" centered className="extra">
        {null}
      </PageTabs>,
    )

    expect(container.firstChild).toHaveClass('extra')
    expect(screen.getByRole('navigation')).toHaveClass('self-center')
  })
})
