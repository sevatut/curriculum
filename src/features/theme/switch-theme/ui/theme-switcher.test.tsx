import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ThemeSwitcher } from '@/features/theme/switch-theme'

describe('ThemeSwitcher', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark')
    document.cookie = 'theme=; Max-Age=0; Path=/'
  })

  it('на светлой теме предлагает перейти на тёмную', () => {
    render(<ThemeSwitcher theme="light" />)

    expect(screen.getByRole('button', { name: 'theme.toDark' })).toBeInTheDocument()
  })

  it('на тёмной теме предлагает перейти на светлую', () => {
    render(<ThemeSwitcher theme="dark" />)

    expect(screen.getByRole('button', { name: 'theme.toLight' })).toBeInTheDocument()
  })

  it('по клику включает тёмную тему: класс на <html>, cookie и подпись', async () => {
    render(<ThemeSwitcher theme="light" />)

    await userEvent.click(screen.getByRole('button', { name: 'theme.toDark' }))

    expect(document.documentElement).toHaveClass('dark')
    expect(document.cookie).toContain('theme=dark')
    expect(screen.getByRole('button', { name: 'theme.toLight' })).toBeInTheDocument()
  })

  it('повторный клик возвращает светлую тему', async () => {
    render(<ThemeSwitcher theme="light" />)

    await userEvent.click(screen.getByRole('button'))
    await userEvent.click(screen.getByRole('button'))

    expect(document.documentElement).not.toHaveClass('dark')
    expect(document.cookie).toContain('theme=light')
    expect(screen.getByRole('button', { name: 'theme.toDark' })).toBeInTheDocument()
  })

  it('с тёмной темы переключает на светлую', async () => {
    document.documentElement.classList.add('dark')
    render(<ThemeSwitcher theme="dark" />)

    await userEvent.click(screen.getByRole('button', { name: 'theme.toLight' }))

    expect(document.documentElement).not.toHaveClass('dark')
    expect(document.cookie).toContain('theme=light')
  })
})
