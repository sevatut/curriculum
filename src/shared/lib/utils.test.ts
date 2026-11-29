import { cn } from '@/shared/lib'

describe('cn', () => {
  it('склеивает классы и пропускает ложные значения', () => {
    expect(cn('a', false && 'b', undefined, 'c')).toBe('a c')
  })
})
