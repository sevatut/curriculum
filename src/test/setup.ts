import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

type I18nState = { language: string }

const i18nState: I18nState = { language: 'en' }
;(globalThis as { __i18nState?: I18nState }).__i18nState = i18nState

vi.mock('next-i18next/client', () => ({
  useT: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      if (!options) return key
      const params = Object.fromEntries(
        Object.entries(options).filter(([name]) => name !== 'interpolation'),
      )
      return Object.keys(params).length ? `${key} ${JSON.stringify(params)}` : key
    },
    i18n: (globalThis as { __i18nState?: I18nState }).__i18nState,
  }),
}))

afterEach(() => {
  cleanup()
  i18nState.language = 'en'
})

if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  })
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}

if (!URL.createObjectURL) {
  URL.createObjectURL = () => 'blob:mock'
  URL.revokeObjectURL = () => {}
}
