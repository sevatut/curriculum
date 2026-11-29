import { act, renderHook } from '@testing-library/react'

import { useIsMobile } from '@/shared/lib/hooks/use-mobile'

type Listener = () => void

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<Listener>()
  const state = { matches }

  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        get matches() {
          return state.matches
        },
        media: query,
        addEventListener: (_: string, listener: Listener) => listeners.add(listener),
        removeEventListener: (_: string, listener: Listener) =>
          listeners.delete(listener),
      }) as unknown as MediaQueryList,
  )

  return {
    listeners,
    set(next: boolean) {
      state.matches = next
      listeners.forEach((listener) => listener())
    },
  }
}

describe('useIsMobile', () => {
  it('возвращает false на широком экране', () => {
    mockMatchMedia(false)
    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(false)
  })

  it('возвращает true на узком экране', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(true)
  })

  it('запрашивает media query с брейкпоинтом 768px', () => {
    mockMatchMedia(false)
    renderHook(() => useIsMobile())

    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 767px)')
  })

  it('реагирует на изменение media query', () => {
    const media = mockMatchMedia(false)
    const { result } = renderHook(() => useIsMobile())

    act(() => media.set(true))

    expect(result.current).toBe(true)
  })

  it('отписывается при размонтировании', () => {
    const media = mockMatchMedia(false)
    const { unmount } = renderHook(() => useIsMobile())
    expect(media.listeners.size).toBe(1)

    unmount()

    expect(media.listeners.size).toBe(0)
  })
})
