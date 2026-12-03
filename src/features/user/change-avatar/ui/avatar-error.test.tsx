import { render, screen } from '@testing-library/react'

import { AvatarError } from '@/features/user/change-avatar/ui/avatar-error'

describe('AvatarError', () => {
  it.each([
    ['invalid', 'profile.errorAvatarInvalid'],
    ['forbidden', 'profile.errorAvatarForbidden'],
    ['generic', 'profile.errorAvatarGeneric'],
  ] as const)('показывает текст для ошибки %s', (error, key) => {
    render(<AvatarError editable error={error} />)

    expect(screen.getByText(key)).toBeInTheDocument()
  })

  it('ничего не показывает без ошибки', () => {
    const { container } = render(<AvatarError editable error={null} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('ничего не показывает в режиме только чтения', () => {
    const { container } = render(<AvatarError editable={false} error="generic" />)

    expect(container).toBeEmptyDOMElement()
  })
})
