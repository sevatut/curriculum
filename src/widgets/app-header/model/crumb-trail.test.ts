import { crumbTrail } from '@/widgets/app-header/model/crumb-trail'

describe('crumbTrail', () => {
  it('для пустого списка возвращает пустой список', () => {
    expect(crumbTrail([])).toEqual([])
  })

  it('одна крошка: она основная, без разделителя, ссылка сохраняется', () => {
    expect(crumbTrail([{ label: 'Сотрудники', href: '/en/employees' }])).toEqual([
      {
        label: 'Сотрудники',
        href: '/en/employees',
        isPrimary: true,
        withSeparator: false,
      },
    ])
  })

  it('две крошки: основной считается последняя, обе остаются ссылками', () => {
    const trail = crumbTrail([
      { label: 'Сотрудники', href: '/en/employees' },
      { label: 'Анна', href: '/en/employees/1' },
    ])

    expect(trail.map((item) => item.isPrimary)).toEqual([false, true])
    expect(trail.map((item) => item.withSeparator)).toEqual([false, true])
    expect(trail.map((item) => item.href)).toEqual(['/en/employees', '/en/employees/1'])
  })

  it('три и более крошек: последняя — вкладка без ссылки, основная — предпоследняя', () => {
    const trail = crumbTrail([
      { label: 'Сотрудники', href: '/en/employees' },
      { label: 'Анна', href: '/en/employees/1' },
      { label: 'Профиль', href: '/en/employees/1/profile' },
    ])

    expect(trail.map((item) => item.isPrimary)).toEqual([false, true, false])
    expect(trail[2].href).toBeUndefined()
    expect(trail[0].href).toBe('/en/employees')
    expect(trail.map((item) => item.withSeparator)).toEqual([false, true, true])
  })

  it('не меняет исходный массив', () => {
    const items = [
      { label: 'A', href: '/a' },
      { label: 'B', href: '/b' },
      { label: 'C', href: '/c' },
    ]
    const copy = structuredClone(items)

    crumbTrail(items)

    expect(items).toEqual(copy)
  })
})
