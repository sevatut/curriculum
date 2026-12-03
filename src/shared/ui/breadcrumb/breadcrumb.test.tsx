import { render, screen } from '@testing-library/react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/ui/breadcrumb'

describe('Breadcrumb', () => {
  it('рендерит nav с aria-label="breadcrumb"', () => {
    render(<Breadcrumb className="custom" />)

    const nav = screen.getByRole('navigation', { name: 'breadcrumb' })
    expect(nav).toHaveAttribute('data-slot', 'breadcrumb')
    expect(nav).toHaveClass('custom')
  })
})

describe('BreadcrumbList / BreadcrumbItem', () => {
  it('рендерит список и элементы с переданными классами', () => {
    render(
      <BreadcrumbList className="list-extra">
        <BreadcrumbItem className="item-extra">Элемент</BreadcrumbItem>
      </BreadcrumbList>,
    )

    expect(screen.getByRole('list')).toHaveClass('list-extra')
    expect(screen.getByRole('listitem')).toHaveClass('item-extra', 'inline-flex')
    expect(screen.getByText('Элемент')).toBeInTheDocument()
  })
})

describe('BreadcrumbLink', () => {
  it('по умолчанию рендерит ссылку', () => {
    render(<BreadcrumbLink href="/employees">Сотрудники</BreadcrumbLink>)

    const link = screen.getByRole('link', { name: 'Сотрудники' })
    expect(link).toHaveAttribute('href', '/employees')
    expect(link).toHaveClass('transition-colors')
  })

  it('поддерживает render-проп для подмены тега', () => {
    render(<BreadcrumbLink render={<button type="button" />}>Кнопка</BreadcrumbLink>)

    expect(screen.getByRole('button', { name: 'Кнопка' })).toBeInTheDocument()
  })
})

describe('BreadcrumbPage', () => {
  it('помечается как текущая страница', () => {
    render(<BreadcrumbPage>Профиль</BreadcrumbPage>)

    const page = screen.getByText('Профиль')
    expect(page).toHaveAttribute('aria-current', 'page')
    expect(page).toHaveAttribute('aria-disabled', 'true')
  })
})

describe('BreadcrumbSeparator', () => {
  it('скрыт от скринридеров и показывает иконку по умолчанию', () => {
    const { container } = render(<BreadcrumbSeparator />)

    expect(container.querySelector('li')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('показывает переданный разделитель', () => {
    const { container } = render(<BreadcrumbSeparator>/</BreadcrumbSeparator>)

    expect(container.querySelector('svg')).not.toBeInTheDocument()
    expect(container.querySelector('li')).toHaveTextContent('/')
  })
})
