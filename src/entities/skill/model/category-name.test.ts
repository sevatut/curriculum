import { formatCategoryName } from '@/entities/skill/model/category-name'

describe('formatCategoryName', () => {
  it('извлекает название из формата "Category N (Название)"', () => {
    expect(formatCategoryName('Category 1 (Frontend)')).toBe('Frontend')
  })

  it('не зависит от регистра и лишних пробелов', () => {
    expect(formatCategoryName('  category   12 (  Backend ) ')).toBe('Backend')
  })

  it('обычное название возвращает без изменений', () => {
    expect(formatCategoryName('Soft skills')).toBe('Soft skills')
  })

  it('не трогает названия, не подходящие под шаблон', () => {
    expect(formatCategoryName('Category (Frontend)')).toBe('Category (Frontend)')
  })
})
