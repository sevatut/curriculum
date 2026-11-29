import { render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/shared/ui/sidebar'
import { TooltipProvider } from '@/shared/ui/tooltip'

const mocks = vi.hoisted(() => ({ isMobile: false }))

vi.mock('@/shared/lib/hooks/use-mobile', () => ({
  useIsMobile: () => mocks.isMobile,
}))

function State() {
  const { state, open, openMobile } = useSidebar()
  return (
    <output data-testid="state">
      {state}|{String(open)}|{String(openMobile)}
    </output>
  )
}

function renderLayout(
  props: Partial<React.ComponentProps<typeof SidebarProvider>> = {},
) {
  return render(
    <SidebarProvider {...props}>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Пункт</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Подвал</SidebarFooter>
      </Sidebar>
      <SidebarInset>Контент</SidebarInset>
      <SidebarTrigger />
      <State />
    </SidebarProvider>,
  )
}

describe('useSidebar', () => {
  it('бросает ошибку вне SidebarProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useSidebar())).toThrow(
      'useSidebar must be used within a SidebarProvider.',
    )
  })
})

describe('SidebarProvider', () => {
  beforeEach(() => {
    mocks.isMobile = false
    document.cookie = 'sidebar_state=; max-age=0; path=/'
  })

  it('по умолчанию раскрыт', () => {
    renderLayout()

    expect(screen.getByTestId('state')).toHaveTextContent('expanded|true|false')
  })

  it('учитывает defaultOpen=false', () => {
    renderLayout({ defaultOpen: false })

    expect(screen.getByTestId('state')).toHaveTextContent('collapsed|false|false')
  })

  it('триггер сворачивает и разворачивает сайдбар', async () => {
    renderLayout()
    const trigger = screen.getByRole('button', { name: 'Переключить сайдбар' })

    await userEvent.click(trigger)
    expect(screen.getByTestId('state')).toHaveTextContent('collapsed')

    await userEvent.click(trigger)
    expect(screen.getByTestId('state')).toHaveTextContent('expanded')
  })

  it('сохраняет состояние в cookie', async () => {
    renderLayout()

    await userEvent.click(screen.getByRole('button', { name: 'Переключить сайдбар' }))

    expect(document.cookie).toContain('sidebar_state=false')
  })

  it('горячая клавиша Ctrl+B переключает сайдбар', async () => {
    renderLayout()

    await userEvent.keyboard('{Control>}b{/Control}')

    expect(screen.getByTestId('state')).toHaveTextContent('collapsed')
  })

  it('горячая клавиша Cmd+B тоже работает', async () => {
    renderLayout()

    await userEvent.keyboard('{Meta>}b{/Meta}')

    expect(screen.getByTestId('state')).toHaveTextContent('collapsed')
  })

  it('клавиша B без модификатора ничего не делает', async () => {
    renderLayout()

    await userEvent.keyboard('b')

    expect(screen.getByTestId('state')).toHaveTextContent('expanded')
  })

  it('в управляемом режиме вызывает onOpenChange и не меняет состояние сам', async () => {
    const onOpenChange = vi.fn()
    renderLayout({ open: true, onOpenChange })

    await userEvent.click(screen.getByRole('button', { name: 'Переключить сайдбар' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.getByTestId('state')).toHaveTextContent('expanded')
  })

  it('onClick триггера вызывается вместе с переключением', async () => {
    const onClick = vi.fn()
    render(
      <SidebarProvider>
        <SidebarTrigger onClick={onClick} />
        <State />
      </SidebarProvider>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Переключить сайдбар' }))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('state')).toHaveTextContent('collapsed')
  })

  it('добавляет className на обёртку', () => {
    const { container } = render(
      <SidebarProvider className="wrapper-extra">x</SidebarProvider>,
    )

    expect(container.firstChild).toHaveClass('wrapper-extra')
    expect(container.firstChild).toHaveAttribute('data-slot', 'sidebar-wrapper')
  })
})

describe('Sidebar (desktop)', () => {
  beforeEach(() => {
    mocks.isMobile = false
  })

  it('рендерит содержимое и отражает состояние в data-state', async () => {
    const { container } = renderLayout()

    expect(screen.getByText('Пункт')).toBeInTheDocument()
    expect(screen.getByText('Подвал')).toBeInTheDocument()
    expect(screen.getByText('Контент')).toBeInTheDocument()
    const sidebar = container.querySelector('[data-slot="sidebar"]')
    expect(sidebar).toHaveAttribute('data-state', 'expanded')

    await userEvent.click(screen.getByRole('button', { name: 'Переключить сайдбар' }))

    expect(sidebar).toHaveAttribute('data-state', 'collapsed')
    expect(sidebar).toHaveAttribute('data-collapsible', 'icon')
  })
})

describe('Sidebar (mobile)', () => {
  beforeEach(() => {
    mocks.isMobile = true
  })

  it('по умолчанию скрыт в закрытом Sheet', () => {
    renderLayout()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('state')).toHaveTextContent('expanded|true|false')
  })

  it('триггер открывает мобильный сайдбар в диалоге', async () => {
    renderLayout()

    await userEvent.click(screen.getByRole('button', { name: 'Переключить сайдбар' }))

    const dialog = await screen.findByRole('dialog', { name: 'Сайдбар' })
    expect(dialog).toHaveAttribute('data-mobile', 'true')
    expect(screen.getByText('Пункт')).toBeInTheDocument()
    expect(screen.getByTestId('state')).toHaveTextContent('expanded|true|true')
  })

  it('Escape закрывает мобильный сайдбар', async () => {
    renderLayout()

    await userEvent.click(screen.getByRole('button', { name: 'Переключить сайдбар' }))
    await screen.findByRole('dialog')
    await userEvent.keyboard('{Escape}')

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('SidebarMenuButton', () => {
  beforeEach(() => {
    mocks.isMobile = false
  })

  function renderButton(props: React.ComponentProps<typeof SidebarMenuButton>) {
    return render(
      <TooltipProvider>
        <SidebarProvider>
          <SidebarMenuButton {...props} />
        </SidebarProvider>
      </TooltipProvider>,
    )
  }

  it('по умолчанию рендерит button', () => {
    renderButton({ children: 'Главная' })

    expect(screen.getByRole('button', { name: 'Главная' })).toBeInTheDocument()
  })

  it('поддерживает render-проп (ссылка вместо кнопки)', () => {
    renderButton({ render: <a href="#main" />, children: 'Главная' })

    expect(screen.getByRole('link', { name: 'Главная' })).toHaveAttribute(
      'href',
      '#main',
    )
  })

  it('передаёт onClick и className', async () => {
    const onClick = vi.fn()
    renderButton({ onClick, className: 'extra', children: 'Главная' })

    const button = screen.getByRole('button', { name: 'Главная' })
    await userEvent.click(button)

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(button).toHaveClass('extra')
  })

  it('с tooltip остаётся доступной кнопкой', () => {
    renderButton({ tooltip: 'Подсказка', children: 'Главная' })

    expect(screen.getByRole('button', { name: 'Главная' })).toBeInTheDocument()
  })
})
