import { navIconShapes } from '@/widgets/app-sidebar/ui/nav-icon-shapes'
import { navItems } from '@/widgets/app-sidebar/ui/nav-items'

describe('navItems', () => {
  it('содержит разделы в нужном порядке', () => {
    expect(navItems.map((item) => item.labelKey)).toEqual([
      'nav.employees',
      'nav.skills',
      'nav.languages',
      'nav.cvs',
      'nav.settings',
    ])
  })

  it('строит ссылки с учётом языка', () => {
    expect(navItems.map((item) => item.href('ru'))).toEqual([
      '/ru/employees',
      '/ru/skills',
      '/ru/languages',
      '/ru/cvs',
      '/ru/settings',
    ])
  })

  it('у каждого раздела есть иконка из navIconShapes', () => {
    const shapes = Object.values(navIconShapes)
    navItems.forEach((item) => expect(shapes).toContain(item.icon))
  })
})

describe('navIconShapes', () => {
  it('у каждой формы заданы размеры, класс и путь', () => {
    Object.values(navIconShapes).forEach((shape) => {
      expect(shape.width).toBeGreaterThan(0)
      expect(shape.height).toBeGreaterThan(0)
      expect(shape.className).toBeTruthy()
      expect(shape.path).toMatch(/^M/)
    })
  })
})
