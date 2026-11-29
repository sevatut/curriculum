import { fireEvent, render, screen } from '@testing-library/react'

import { UserAvatar } from '@/entities/user/ui/user-avatar'

describe('UserAvatar', () => {
  it('без src показывает инициал', () => {
    render(<UserAvatar src="" initial="А" />)

    expect(screen.getByText('А')).toBeInTheDocument()
    expect(screen.queryByRole('img', { hidden: true })).not.toBeInTheDocument()
  })

  it('заглушка скрыта от скринридеров', () => {
    render(<UserAvatar src="" initial="А" />)

    expect(screen.getByText('А')).toHaveAttribute('aria-hidden', 'true')
  })

  it('применяет размер и тон по умолчанию (md, primary)', () => {
    render(<UserAvatar src="" initial="А" />)

    expect(screen.getByText('А')).toHaveClass('size-10', 'bg-primary')
  })

  it('применяет заданные размер и тон', () => {
    render(<UserAvatar src="" initial="А" size="lg" tone="muted" />)

    expect(screen.getByText('А')).toHaveClass('size-32', 'bg-avatar-muted')
  })

  it('с http(s)-ссылкой показывает изображение как есть', () => {
    const { container } = render(<UserAvatar src="https://x.test/a.png" initial="А" />)

    const img = container.querySelector('img')
    expect(img).toHaveAttribute('src', expect.stringContaining('x.test'))
    expect(screen.queryByText('А')).not.toBeInTheDocument()
  })

  it('data:-ссылку использует без изменений', () => {
    const src = 'data:image/png;base64,AAAA'
    const { container } = render(<UserAvatar src={src} initial="А" />)

    expect(container.querySelector('img')).toHaveAttribute('src', src)
  })

  it('«голую» base64-строку превращает в data:image/jpeg', () => {
    const { container } = render(<UserAvatar src="AAAA" initial="А" />)

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'data:image/jpeg;base64,AAAA',
    )
  })

  it('при ошибке загрузки изображения переключается на инициал', () => {
    const { container } = render(
      <UserAvatar src="https://x.test/broken.png" initial="Б" />,
    )

    fireEvent.error(container.querySelector('img') as HTMLImageElement)

    expect(screen.getByText('Б')).toBeInTheDocument()
    expect(container.querySelector('img')).not.toBeInTheDocument()
  })
})
