import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/sheet'

function renderSheet(props: Partial<React.ComponentProps<typeof SheetContent>> = {}) {
  return render(
    <Sheet>
      <SheetTrigger>Открыть</SheetTrigger>
      <SheetContent {...props}>
        <SheetHeader>
          <SheetTitle>Заголовок</SheetTitle>
          <SheetDescription>Описание</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose>Готово</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>,
  )
}

describe('Sheet', () => {
  it('закрыт по умолчанию', () => {
    renderSheet()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('открывается по триггеру и показывает заголовок и описание', async () => {
    renderSheet()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))

    const dialog = await screen.findByRole('dialog', { name: 'Заголовок' })
    expect(dialog).toHaveAccessibleDescription('Описание')
  })

  it('по умолчанию открывается справа', async () => {
    renderSheet()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))

    expect(await screen.findByRole('dialog')).toHaveAttribute('data-side', 'right')
  })

  it('поддерживает выбор стороны', async () => {
    renderSheet({ side: 'left' })

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))

    expect(await screen.findByRole('dialog')).toHaveAttribute('data-side', 'left')
  })

  it('закрывается встроенной кнопкой Close', async () => {
    renderSheet()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('showCloseButton=false убирает встроенную кнопку', async () => {
    renderSheet({ showCloseButton: false })

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))
    await screen.findByRole('dialog')

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('закрывается через SheetClose в содержимом', async () => {
    renderSheet()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Готово' }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('закрывается по Escape', async () => {
    renderSheet()

    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }))
    await screen.findByRole('dialog')
    await userEvent.keyboard('{Escape}')

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('SheetHeader и SheetFooter принимают className', () => {
    const { container } = render(
      <>
        <SheetHeader className="h-extra" />
        <SheetFooter className="f-extra" />
      </>,
    )

    expect(container.querySelector('[data-slot="sheet-header"]')).toHaveClass('h-extra')
    expect(container.querySelector('[data-slot="sheet-footer"]')).toHaveClass('f-extra')
  })
})
