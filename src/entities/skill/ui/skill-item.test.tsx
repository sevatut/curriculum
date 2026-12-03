import { render, screen } from '@testing-library/react'

import { masteryConfig } from '@/entities/skill/model/mastery-config'
import { SkillItem } from '@/entities/skill/ui/skill-item'
import {
  removalSelectedLabelClassName,
  removalSelectedMarkerClassName,
} from '@/shared/ui/removal-selection'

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

  it('в выбранном состоянии приглушает полосу и зачёркивает название', () => {
    const { container } = render(<SkillItem name="React" mastery="Master" selected />)

    expect(container.querySelector('[style*="width"]')).toHaveClass(
      removalSelectedMarkerClassName,
    )
    expect(screen.getByText('React')).toHaveClass(
      ...removalSelectedLabelClassName.split(' '),
    )
    expect(screen.getByText('React')).not.toHaveClass('text-skill-text')
  })

  it('в обычном состоянии название приглушено', () => {
    render(<SkillItem name="React" mastery="Master" />)

    expect(screen.getByText('React')).toHaveClass('text-skill-text')
  })
})
