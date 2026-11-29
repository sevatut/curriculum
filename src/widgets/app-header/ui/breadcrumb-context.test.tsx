import { act, render, renderHook, screen } from '@testing-library/react'

import {
  BreadcrumbProvider,
  useBreadcrumbs,
} from '@/widgets/app-header/ui/breadcrumb-context'

describe('BreadcrumbProvider / useBreadcrumbs', () => {
  it('вне провайдера бросает ошибку', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useBreadcrumbs())).toThrow(
      'useBreadcrumbs must be used within BreadcrumbProvider',
    )
  })

  it('по умолчанию крошек нет (null)', () => {
    const { result } = renderHook(() => useBreadcrumbs(), {
      wrapper: BreadcrumbProvider,
    })

    expect(result.current.items).toBeNull()
  })

  it('setItems обновляет значение, null сбрасывает его', () => {
    const { result } = renderHook(() => useBreadcrumbs(), {
      wrapper: BreadcrumbProvider,
    })

    act(() => result.current.setItems([{ label: 'A' }]))
    expect(result.current.items).toEqual([{ label: 'A' }])

    act(() => result.current.setItems(null))
    expect(result.current.items).toBeNull()
  })

  it('рендерит children', () => {
    render(
      <BreadcrumbProvider>
        <p>внутри</p>
      </BreadcrumbProvider>,
    )

    expect(screen.getByText('внутри')).toBeInTheDocument()
  })
})
