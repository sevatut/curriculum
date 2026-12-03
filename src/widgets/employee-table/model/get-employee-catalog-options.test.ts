import { getDepartments } from '@/entities/department'
import { getPositions } from '@/entities/position'
import { getEmployeeCatalogOptions } from '@/widgets/employee-table/model/get-employee-catalog-options'

vi.mock('@/entities/department', async () => {
  const { departmentDisplayName } =
    await import('@/entities/department/model/department-name')
  return { getDepartments: vi.fn(), departmentDisplayName }
})

vi.mock('@/entities/position', () => ({ getPositions: vi.fn() }))

describe('getEmployeeCatalogOptions', () => {
  it('преобразует отделы и должности в варианты для select', async () => {
    vi.mocked(getDepartments).mockResolvedValue([
      { id: 'd1', name: 'Отдел разработки (DEV)' },
      { id: 'd2', name: 'Бухгалтерия' },
    ])
    vi.mocked(getPositions).mockResolvedValue([{ id: 'p1', name: 'Инженер' }])

    await expect(getEmployeeCatalogOptions()).resolves.toEqual({
      departments: [
        { value: 'd1', label: 'DEV' },
        { value: 'd2', label: 'Бухгалтерия' },
      ],
      positions: [{ value: 'p1', label: 'Инженер' }],
    })
  })

  it('для пустых справочников возвращает пустые списки', async () => {
    vi.mocked(getDepartments).mockResolvedValue([])
    vi.mocked(getPositions).mockResolvedValue([])

    await expect(getEmployeeCatalogOptions()).resolves.toEqual({
      departments: [],
      positions: [],
    })
  })

  it('если один из запросов упал, пробрасывает ошибку', async () => {
    vi.mocked(getDepartments).mockResolvedValue([])
    vi.mocked(getPositions).mockRejectedValue(new Error('boom'))

    await expect(getEmployeeCatalogOptions()).rejects.toThrow('boom')
  })
})
