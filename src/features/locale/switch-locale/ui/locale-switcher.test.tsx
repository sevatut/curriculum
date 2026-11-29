import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LocaleSwitcher } from '@/features/locale/switch-locale'
import { setTestLanguage } from '@/test/i18n'

const mocks = vi.hoisted(() => ({ pathname: '/en/cvs', push: vi.fn() }))

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ push: mocks.push }),
}))

describe('LocaleSwitcher', () => {
  it('показывает кнопку переключения языка', () => {
    render(<LocaleSwitcher />)

    expect(screen.getByRole('button', { name: 'switchLocale' })).toHaveAttribute(
      'type',
      'button',
    )
  })

  it('с английского переключает на русский, сохраняя путь', async () => {
    mocks.pathname = '/en/cvs/42/details'
    render(<LocaleSwitcher />)

    await userEvent.click(screen.getByRole('button'))

    expect(mocks.push).toHaveBeenCalledWith('/ru/cvs/42/details')
  })

  it('с русского переключает на английский', async () => {
    setTestLanguage('ru')
    mocks.pathname = '/ru/employees'
    render(<LocaleSwitcher />)

    await userEvent.click(screen.getByRole('button'))

    expect(mocks.push).toHaveBeenCalledWith('/en/employees')
  })

  it('на корне только с языком остаётся корень нового языка', async () => {
    mocks.pathname = '/en'
    render(<LocaleSwitcher />)

    await userEvent.click(screen.getByRole('button'))

    expect(mocks.push).toHaveBeenCalledWith('/ru')
  })

  it('на пустом пути ведёт на корень нового языка', async () => {
    mocks.pathname = '/'
    render(<LocaleSwitcher />)

    await userEvent.click(screen.getByRole('button'))

    expect(mocks.push).toHaveBeenCalledWith('/ru')
  })

  it('если в пути нет языка, добавляет его в начало', async () => {
    mocks.pathname = '/cvs'
    render(<LocaleSwitcher />)

    await userEvent.click(screen.getByRole('button'))

    expect(mocks.push).toHaveBeenCalledWith('/ru/cvs')
  })
})
