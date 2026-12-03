import type { ProfileSkill, Skill } from '@/entities/skill/model/skill'
import { availableSkills } from '@/widgets/employee-skills/model/available-skills'

const skill = (id: string, name: string): Skill => ({
  id,
  name,
  category: { id: 'c1', name: 'Frontend' },
})
const owned = (id: string, name: string): ProfileSkill => ({
  id,
  name,
  categoryId: 'c1',
  mastery: 'Expert',
})

const catalog = [skill('1', 'React'), skill('2', 'Vue'), skill('3', 'Angular')]

describe('availableSkills', () => {
  it('без своих навыков возвращает весь каталог', () => {
    expect(availableSkills(catalog, [])).toEqual(catalog)
  })

  it('исключает навыки, которые уже есть у сотрудника', () => {
    expect(availableSkills(catalog, [owned('x', 'Vue')]).map((s) => s.id)).toEqual([
      '1',
      '3',
    ])
  })

  it('сравнивает названия без учёта регистра и пробелов по краям', () => {
    expect(
      availableSkills(catalog, [owned('x', ' react '), owned('y', 'ANGULAR')]).map(
        (s) => s.id,
      ),
    ).toEqual(['2'])
  })

  it('если все навыки уже есть, возвращает пустой список', () => {
    expect(
      availableSkills(catalog, [
        owned('a', 'React'),
        owned('b', 'Vue'),
        owned('c', 'Angular'),
      ]),
    ).toEqual([])
  })

  it('игнорирует навыки сотрудника, которых нет в каталоге', () => {
    expect(availableSkills(catalog, [owned('x', 'COBOL')])).toEqual(catalog)
  })
})
