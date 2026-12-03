import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CvFormFields } from '@/features/cv/cv-form/ui/cv-form-fields'

describe('CvFormFields', () => {
  it('рендерит три поля: название, образование, описание', () => {
    render(<CvFormFields />)

    expect(screen.getByRole('textbox', { name: 'column.name' })).toHaveAttribute(
      'name',
      'name',
    )
    expect(screen.getByRole('textbox', { name: 'column.education' })).toHaveAttribute(
      'name',
      'education',
    )
    const description = screen.getByRole('textbox', { name: 'cvForm.description' })
    expect(description.tagName).toBe('TEXTAREA')
    expect(description).toHaveAttribute('rows', '5')
  })

  it('название обязательно', () => {
    render(<CvFormFields />)

    expect(screen.getByRole('textbox', { name: 'column.name' })).toBeRequired()
    expect(screen.getByRole('textbox', { name: 'column.education' })).not.toBeRequired()
  })

  it('подставляет начальные значения', () => {
    render(
      <CvFormFields
        values={{ name: 'Мой CV', education: 'МГУ', description: 'О себе' }}
      />,
    )

    expect(screen.getByRole('textbox', { name: 'column.name' })).toHaveValue('Мой CV')
    expect(screen.getByRole('textbox', { name: 'column.education' })).toHaveValue('МГУ')
    expect(screen.getByRole('textbox', { name: 'cvForm.description' })).toHaveValue(
      'О себе',
    )
  })

  it('disabled блокирует все поля', () => {
    render(<CvFormFields disabled />)

    screen.getAllByRole('textbox').forEach((field) => expect(field).toBeDisabled())
  })

  it('поля можно редактировать', async () => {
    render(<CvFormFields />)

    await userEvent.type(screen.getByRole('textbox', { name: 'column.name' }), 'CV')

    expect(screen.getByRole('textbox', { name: 'column.name' })).toHaveValue('CV')
  })
})
