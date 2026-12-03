import { render, screen } from '@testing-library/react'

import { EmployeeProfileLink } from '@/widgets/employee-table/ui/employee-profile-link'

describe('EmployeeProfileLink', () => {
  it('рендерит ссылку с href и доступной подписью', () => {
    render(<EmployeeProfileLink href="/en/employees/u1/profile" label="Действия" />)

    expect(screen.getByRole('link', { name: 'Действия' })).toHaveAttribute(
      'href',
      '/en/employees/u1/profile',
    )
  })

  it('иконка декоративная', () => {
    const { container } = render(<EmployeeProfileLink href="/x" label="Действия" />)

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
