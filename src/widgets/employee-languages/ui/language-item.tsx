import { cn } from 'cn'

import type { Proficiency } from '@/entities/language/model/proficiency'
import { proficiencyConfig } from '@/entities/language/model/proficiency-config'
import {
  removalSelectedLabelClassName,
  removalSelectedMarkerClassName,
} from '@/shared/ui/removal-selection'

type LanguageItemProps = {
  name: string
  proficiency: Proficiency
  label: string
  selected?: boolean
}

export function LanguageItem({
  name,
  proficiency,
  label,
  selected = false,
}: LanguageItemProps) {
  return (
    <div
      className="flex items-center gap-6"
      role="group"
      aria-label={`${name} — ${label}`}
    >
      <span
        className={cn(
          'font-semibold text-lg group-hover:text-chip-hover',
          proficiencyConfig[proficiency],
          selected && removalSelectedMarkerClassName,
        )}
      >
        {label}
      </span>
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
