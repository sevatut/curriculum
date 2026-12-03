import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SidebarProvider, useSidebar } from '@/shared/ui/sidebar'
import { SidebarCollapseButton } from '@/widgets/app-sidebar/ui/sidebar-collapse-button'

function State() {
  return <output data-testid="state">{useSidebar().state}</output>
}

describe('SidebarCollapseButton', () => {
  it('рендерит кнопку с подписью nav.collapse', () => {
    render(
      <SidebarProvider>
        <SidebarCollapseButton />
      </SidebarProvider>,
    )

    expect(screen.getByRole('button', { name: 'nav.collapse' })).toBeInTheDocument()
  })

  it('по клику сворачивает и разворачивает сайдбар', async () => {
    render(
      <SidebarProvider>
        <SidebarCollapseButton />
        <State />
      </SidebarProvider>,
    )
    const button = screen.getByRole('button', { name: 'nav.collapse' })

    await userEvent.click(button)
    expect(screen.getByTestId('state')).toHaveTextContent('collapsed')

    await userEvent.click(button)
    expect(screen.getByTestId('state')).toHaveTextContent('expanded')
  })
})
