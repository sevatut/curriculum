import Link from 'next/link'
import { Fragment } from 'react'
import { cn } from 'cn'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/ui/breadcrumb'
import { ChevronLeftIcon } from '@/shared/ui/chevron-left-icon'
import { crumbTrail } from '@/widgets/app-header/model/crumb-trail'
import type { Crumb } from '@/widgets/app-header/model/crumb'

export function BreadcrumbTrail({
  items,
  label,
}: {
  items: readonly Crumb[]
  label: string
}) {
  return (
    <Breadcrumb aria-label={label}>
      <BreadcrumbList className="w-full flex-nowrap gap-2 overflow-hidden pb-1 text-base leading-6 tracking-basic">
        {crumbTrail(items).map((item, index) => (
          <Fragment key={index}>
            {item.withSeparator && (
              <BreadcrumbSeparator>
                <span className="flex size-5 items-center justify-center">
                  <ChevronLeftIcon width={6.17} height={10} className="rotate-180" />
                </span>
              </BreadcrumbSeparator>
            )}
            <BreadcrumbItem
              className={item.isPrimary ? 'min-w-0 shrink overflow-hidden' : 'shrink-0'}
            >
              {item.href ? (
                <BreadcrumbLink
                  render={<Link href={item.href} />}
                  className={cn(
                    'truncate',
                    item.isPrimary
                      ? 'block max-w-full text-primary hover:text-primary/80'
                      : 'hover:text-primary',
                  )}
                >
                  {item.label}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage
                  className={cn(
                    'truncate',
                    item.isPrimary ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {item.label}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
