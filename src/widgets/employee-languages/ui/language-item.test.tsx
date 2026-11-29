import { render, screen } from '@testing-library/react'

import { LanguageItem } from '@/widgets/employee-languages/ui/language-item'

describe('LanguageItem', () => {
  it('показывает уровень и название, а группа подписана «название — уровень»', () => {
    render(<LanguageItem name="English" proficiency="B2" label="Upper-intermediate" />)

    expect(
      screen.getByRole('group', { name: 'English — Upper-intermediate' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Upper-intermediate')).toBeInTheDocument()
    expect(screen.getByText('English')).toBeInTheDocument()
  })

  it.each([
    ['A1', 'text-skill-text'],
    ['B1', 'text-lang-b1'],
    ['C2', 'text-lang-c2'],
    ['Native', 'text-primary'],
  ] as const)('уровень %s окрашивается классом %s', (proficiency, className) => {
    render(<LanguageItem name="X" proficiency={proficiency} label="L" />)

    expect(screen.getByText('L')).toHaveClass(className)
  })

  it('в выбранном состоянии оба текста подсвечены foreground', () => {
    render(<LanguageItem name="English" proficiency="C1" label="Advanced" selected />)

    expect(screen.getByText('Advanced')).toHaveClass('text-foreground')
    expect(screen.getByText('English')).toHaveClass('text-foreground')
    expect(screen.getByText('Advanced')).not.toHaveClass('text-lang-c1')
  })
})
