import { staticBreadcrumbsFromPath } from '@/widgets/app-header/model/static-section'

const translate = (key: string) => `t:${key}`

function crumbs(pathname: string, lng = 'en') {
  return staticBreadcrumbsFromPath(pathname, lng, translate, 'Главная')
}

describe('staticBreadcrumbsFromPath', () => {
  it.each(['/', '/en', '/en/'])(
    'для главной %s возвращает крошку «Главная» без ссылки',
    (path) => {
      expect(crumbs(path)).toEqual([{ label: 'Главная' }])
    },
  )

  it('для неизвестного раздела возвращает «Главная»', () => {
    expect(crumbs('/en/unknown')).toEqual([{ label: 'Главная' }])
  })

  it.each([
    ['employees', 'nav.employees'],
    ['skills', 'nav.skills'],
    ['languages', 'nav.languages'],
    ['cvs', 'nav.cvs'],
    ['settings', 'nav.settings'],
  ])('раздел верхнего уровня %s — крошка без ссылки', (section, key) => {
    expect(crumbs(`/en/${section}`)).toEqual([{ label: `t:${key}`, href: undefined }])
  })

  it('во вложенном маршруте крошка раздела получает ссылку на список', () => {
    expect(crumbs('/en/employees/42/profile')).toEqual([
      { label: 't:nav.employees', href: '/en/employees' },
    ])
    expect(crumbs('/en/cvs/7')).toEqual([{ label: 't:nav.cvs', href: '/en/cvs' }])
  })

  it('использует язык в ссылке', () => {
    expect(crumbs('/ru/skills/1', 'ru')).toEqual([
      { label: 't:nav.skills', href: '/ru/skills' },
    ])
  })

  it('работает, если в пути нет префикса языка', () => {
    expect(crumbs('/cvs/1')).toEqual([{ label: 't:nav.cvs', href: '/en/cvs' }])
  })
})
