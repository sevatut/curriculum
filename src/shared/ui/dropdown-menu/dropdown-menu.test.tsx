import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

function renderMenu(onSelect = vi.fn()) {
  render(
    <DropdownMenu>
      <DropdownMenuTrigger>Открыть меню</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onSelect}>Редактировать</DropdownMenuItem>
        <DropdownMenuItem disabled>Удалить</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  )
  return onSelect
}

describe('DropdownMenu', () => {
  it('по умолчанию закрыто: показан только триггер', () => {
    renderMenu()

    expect(screen.getByRole('button', { name: 'Открыть меню' })).toHaveAttribute(
      'data-slot',
      'dropdown-menu-trigger',
    )
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('открывается по клику на триггер и показывает пункты', async () => {
    renderMenu()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))

    expect(await screen.findByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Редактировать' })).toHaveAttribute(
      'data-slot',
      'dropdown-menu-item',
    )
  })

  it('клик по пункту вызывает обработчик и закрывает меню', async () => {
    const onSelect = renderMenu()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Редактировать' }),
    )

    expect(onSelect).toHaveBeenCalledTimes(1)
    await vi.waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('отключённый пункт не вызывает обработчик', async () => {
    const onDisabled = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Меню</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onClick={onDisabled}>
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Меню' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Удалить' }))

    expect(onDisabled).not.toHaveBeenCalled()
  })

  it('Escape закрывает меню', async () => {
    renderMenu()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть меню' }))
    await screen.findByRole('menu')
    await userEvent.keyboard('{Escape}')

    await vi.waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })
})
