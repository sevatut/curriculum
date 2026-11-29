import { render, screen } from '@testing-library/react'

import { LanguageActionErrorMessage } from '@/widgets/employee-languages/ui/language-action-error'

describe('LanguageActionErrorMessage', () => {
  it('без ошибки ничего не показывает', () => {
    const { container } = render(<LanguageActionErrorMessage />)

    expect(container).toBeEmptyDOMElement()
  })

  it.each([
    ['required', 'languages.errorRequired'],
    ['duplicate', 'languages.errorDuplicate'],
    ['forbidden', 'languages.errorForbidden'],
    ['generic', 'languages.errorGeneric'],
  ] as const)('ошибка %s показывается в role="alert"', (error, key) => {
    render(<LanguageActionErrorMessage error={error} />)

    expect(screen.getByRole('alert')).toHaveTextContent(key)
  })
})
