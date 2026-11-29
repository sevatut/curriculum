import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/ui/tooltip'

describe('Tooltip', () => {
  it('показывает содержимое, когда open=true', () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Наведи</TooltipTrigger>
          <TooltipContent>Подсказка</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )

    expect(screen.getByText('Подсказка')).toHaveAttribute(
      'data-slot',
      'tooltip-content',
    )
  })

  it('не показывает содержимое, пока закрыто', () => {
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Наведи</TooltipTrigger>
          <TooltipContent>Подсказка</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )

    expect(screen.getByRole('button', { name: 'Наведи' })).toHaveAttribute(
      'data-slot',
      'tooltip-trigger',
    )
    expect(screen.queryByText('Подсказка')).not.toBeInTheDocument()
  })

  it('показывает подсказку при наведении', async () => {
    render(
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger>Наведи</TooltipTrigger>
          <TooltipContent>Подсказка</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )

    await userEvent.hover(screen.getByRole('button', { name: 'Наведи' }))

    expect(await screen.findByText('Подсказка')).toBeInTheDocument()
  })

  it('применяет пользовательский className и сторону', () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Наведи</TooltipTrigger>
          <TooltipContent className="extra" side="right">
            Подсказка
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )

    const content = screen.getByText('Подсказка')
    expect(content).toHaveClass('extra')
    expect(content).toHaveAttribute('data-side', 'right')
  })
})
