import { render, screen } from '@testing-library/react'

import { CvDetailsSubmit } from '@/features/cv/update-cv/ui/cv-details-submit'

describe('CvDetailsSubmit', () => {
  it('рендерит кнопку отправки', () => {
    render(<CvDetailsSubmit disabled={false} />)

    const button = screen.getByRole('button', { name: 'details.update' })
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toBeEnabled()
  })

  it('disabled блокирует кнопку', () => {
    render(<CvDetailsSubmit disabled />)

    expect(screen.getByRole('button', { name: 'details.update' })).toBeDisabled()
  })

  it('без ошибки сообщения нет', () => {
    render(<CvDetailsSubmit disabled={false} />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    ['required', 'cvForm.errorRequired'],
    ['forbidden', 'cvForm.errorForbidden'],
    ['generic', 'cvForm.errorGeneric'],
  ] as const)('ошибка %s показывает ключ %s', (error, key) => {
    render(<CvDetailsSubmit disabled={false} error={error} />)

    expect(screen.getByRole('alert')).toHaveTextContent(key)
  })
})
