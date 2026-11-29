import { render, screen } from '@testing-library/react'

import {
  BreadcrumbProvider,
  useBreadcrumbs,
} from '@/widgets/app-header/ui/breadcrumb-context'
import { TabbedSetBreadcrumbs } from '@/widgets/app-header/ui/tabbed-set-breadcrumbs'

const mocks = vi.hoisted(() => ({ segment: 'profile' as string | null }))

vi.mock('next/navigation', () => ({
  useSelectedLayoutSegment: () => mocks.segment,
}))

function Current() {
  const { items } = useBreadcrumbs()
  return <output data-testid="items">{items ? JSON.stringify(items) : 'null'}</output>
}

const baseItems = [{ label: 'Сотрудники', href: '/en/employees' }, { label: 'Анна' }]
const tabs = [
  { segment: 'profile', label: 'Профиль' },
  { segment: 'skills', label: 'Навыки' },
]

function renderWithProvider(segment: string | null, items = baseItems) {
  mocks.segment = segment
  return render(
    <BreadcrumbProvider>
      <TabbedSetBreadcrumbs items={items} tabs={tabs} />
      <Current />
    </BreadcrumbProvider>,
  )
}

describe('TabbedSetBreadcrumbs', () => {
  it('добавляет к крошкам название активной вкладки', () => {
    renderWithProvider('skills')

    expect(JSON.parse(screen.getByTestId('items').textContent!)).toEqual([
      ...baseItems,
      { label: 'Навыки' },
    ])
  })

  it('если вкладка не найдена, использует только базовые крошки', () => {
    renderWithProvider(null)

    expect(JSON.parse(screen.getByTestId('items').textContent!)).toEqual(baseItems)
  })

  it('обновляет крошки при смене вкладки', () => {
    const { rerender } = renderWithProvider('profile')
    expect(screen.getByTestId('items').textContent).toContain('Профиль')

    mocks.segment = 'skills'
    rerender(
      <BreadcrumbProvider>
        <TabbedSetBreadcrumbs items={baseItems} tabs={tabs} />
        <Current />
      </BreadcrumbProvider>,
    )

    expect(screen.getByTestId('items').textContent).toContain('Навыки')
  })

  it('при размонтировании сбрасывает крошки в null', () => {
    function Harness({ show }: { show: boolean }) {
      return (
        <BreadcrumbProvider>
          {show && <TabbedSetBreadcrumbs items={baseItems} tabs={tabs} />}
          <Current />
        </BreadcrumbProvider>
      )
    }
    mocks.segment = 'profile'
    const { rerender } = render(<Harness show />)
    expect(screen.getByTestId('items').textContent).not.toBe('null')

    rerender(<Harness show={false} />)

    expect(screen.getByTestId('items')).toHaveTextContent('null')
  })

  it('ничего не рендерит сам', () => {
    const { container } = render(
      <BreadcrumbProvider>
        <TabbedSetBreadcrumbs items={baseItems} tabs={tabs} />
      </BreadcrumbProvider>,
    )

    expect(container).toBeEmptyDOMElement()
  })
})
