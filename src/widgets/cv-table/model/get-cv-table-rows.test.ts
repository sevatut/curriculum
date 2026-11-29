import { getCvs } from '@/entities/cv'
import { getCvTableRows } from '@/widgets/cv-table/model/get-cv-table-rows'

vi.mock('@/entities/cv', () => ({ getCvs: vi.fn() }))

const cvs = vi.mocked(getCvs)

describe('getCvTableRows', () => {
  it('преобразует резюме в строки таблицы', async () => {
    cvs.mockResolvedValue([
      {
        id: 'cv1',
        name: 'Frontend',
        education: 'МГУ',
        description: 'Описание',
        user: { id: 'u1', email: 'a@b.co' },
      },
    ])

    await expect(getCvTableRows()).resolves.toEqual([
      {
        id: 'cv1',
        name: 'Frontend',
        education: 'МГУ',
        employee: 'a@b.co',
        description: 'Описание',
        userId: 'u1',
      },
    ])
  })

  it('null в education и description заменяет на пустую строку', async () => {
    cvs.mockResolvedValue([
      {
        id: 'cv1',
        name: 'X',
        education: null,
        description: null,
        user: { id: 'u', email: 'e' },
      },
    ])

    const [row] = await getCvTableRows()

    expect(row.education).toBe('')
    expect(row.description).toBe('')
  })

  it('для пустого списка возвращает пустой список', async () => {
    cvs.mockResolvedValue([])

    await expect(getCvTableRows()).resolves.toEqual([])
  })

  it('пробрасывает ошибку источника данных', async () => {
    cvs.mockRejectedValue(new Error('network'))

    await expect(getCvTableRows()).rejects.toThrow('network')
  })
})
