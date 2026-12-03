import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { TextField } from '@/shared/ui/text-field/text-field'

describe('TextField', () => {
  it('показывает подпись и поле ввода', () => {
    render(<TextField label="Email" aria-label="Email" name="email" />)

    expect(screen.getByText('Email')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'name',
      'email',
    )
  })

  it('принимает ввод', async () => {
    render(<TextField label="Email" aria-label="Email" />)

    await userEvent.type(screen.getByRole('textbox'), 'hi')

    expect(screen.getByRole('textbox')).toHaveValue('hi')
  })

  it('показывает rightElement', () => {
    render(<TextField label="Email" rightElement={<button>Доп</button>} />)

    expect(screen.getByRole('button', { name: 'Доп' })).toBeInTheDocument()
  })

  it('в многострочном режиме рендерит textarea с нужными атрибутами', () => {
    render(
      <TextField
        label="О себе"
        aria-label="О себе"
        name="bio"
        multiline
        rows={4}
        defaultValue="Текст"
        required
        disabled
      />,
    )

    const textarea = screen.getByRole('textbox', { name: 'О себе' })
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveAttribute('rows', '4')
    expect(textarea).toHaveAttribute('name', 'bio')
    expect(textarea).toHaveValue('Текст')
    expect(textarea).toBeRequired()
    expect(textarea).toBeDisabled()
  })

  it('поддерживает disabled в однострочном режиме', () => {
    render(<TextField label="Email" aria-label="Email" disabled />)

    expect(screen.getByRole('textbox')).toBeDisabled()
  })
})
