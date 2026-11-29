import { buttonVariants } from '@/shared/ui/button'

describe('buttonVariants', () => {
  it('использует primary и narrow по умолчанию', () => {
    const classes = buttonVariants()

    expect(classes).toContain('bg-primary')
    expect(classes).toContain('w-[var(--button-width-narrow)]')
  })

  it.each([
    ['primary', 'bg-primary'],
    ['transparent', 'bg-transparent'],
    ['outlined', 'border-primary/50'],
    ['base', 'border-border'],
    ['link', 'text-primary'],
  ] as const)('вариант %s содержит класс %s', (variant, expected) => {
    expect(buttonVariants({ variant })).toContain(expected)
  })

  it.each([
    ['narrow', 'w-[var(--button-width-narrow)]'],
    ['action', 'w-[var(--button-width-action)]'],
    ['form', 'min-w-[var(--button-width-form-min)]'],
    ['compact', 'h-10'],
  ] as const)('размер %s содержит класс %s', (size, expected) => {
    expect(buttonVariants({ size })).toContain(expected)
  })

  it('добавляет переданный className', () => {
    expect(buttonVariants({ className: 'extra' })).toContain('extra')
  })
})
