import { cn } from 'cn'

import { masteryConfig } from '@/entities/skill/model/mastery-config'
import type { SkillItemProps } from '@/entities/skill/model/types'
import {
  removalSelectedLabelClassName,
  removalSelectedMarkerClassName,
} from '@/shared/ui/removal-selection'

export function SkillItem({ name, mastery, selected = false }: SkillItemProps) {
  const config = masteryConfig[mastery]

  return (
    <div
      className="flex items-center gap-4"
      role="group"
      aria-label={`${name} — ${mastery}`}
    >
      <div className={cn('h-1 w-20', config.bgClass)} aria-hidden="true">
        <div
          className={cn(
            'h-1',
            config.barClass,
            selected && removalSelectedMarkerClassName,
          )}
          aria-hidden="true"
          style={{ width: `${config.progress}%` }}
        />
      </div>
      <span
        className={cn(
          'group-hover:text-chip-hover',
          selected ? removalSelectedLabelClassName : 'text-skill-text',
        )}
      >
        {name}
      </span>
    </div>
  )
}
