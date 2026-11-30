'use client'

import { AppBreadcrumbs } from '@/widgets/app-header/ui/app-breadcrumbs'

export function AppHeader({ lng }: { lng: string }) {
  return (
    <header className="flex h-11 min-w-0 shrink-0 items-start overflow-hidden px-5 pt-4">
      <AppBreadcrumbs lng={lng} />
    </header>
  )
}
