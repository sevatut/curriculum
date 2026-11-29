import { render, screen } from '@testing-library/react'

import { masteryConfig } from '@/entities/skill/model/mastery-config'
import { SkillItem } from '@/entities/skill/ui/skill-item'

describe('SkillItem', () => {
  it('показывает название и доступную подпись с уровнем', () => {
    render(<SkillItem name="React" mastery="Expert" />)

    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'React — Expert' })).toBeInTheDocument()
  })

  it('ширина индикатора соответствует уровню мастерства', () => {
    const { container } = render(<SkillItem name="React" mastery="Competent" />)

    const bar = container.querySelector(`.${masteryConfig.Competent.barClass}`)
    expect(bar).toHaveStyle({ width: '60%' })
  })

  it.each(['Novice', 'Advanced', 'Competent', 'Expert', 'Master'] as const)(
    'для уровня %s применяет свой фон шкалы',
    (mastery) => {
      const { container } = render(<SkillItem name="X" mastery={mastery} />)

      expect(container.querySelector('[aria-hidden="true"]')).toHaveClass(
        masteryConfig[mastery].bgClass,
      )
    },
  )

  it('в выбранном состоянии прячет полосу прогресса и подсвечивает название', () => {
    const { container } = render(<SkillItem name="React" mastery="Master" selected />)

    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1)
    expect(screen.getByText('React')).toHaveClass('text-foreground')
  })

  it('в обычном состоянии название приглушено', () => {
    render(<SkillItem name="React" mastery="Master" />)

    expect(screen.getByText('React')).toHaveClass('text-skill-text')
  })
})
