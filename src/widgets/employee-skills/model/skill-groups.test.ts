import type { ProfileSkill, SkillCategory } from '@/entities/skill/model/skill'
import { groupSkillsByCategory } from '@/widgets/employee-skills/model/skill-groups'

const categories: SkillCategory[] = [
  { id: 'c1', name: 'Frontend', order: 1 },
  { id: 'c2', name: 'Backend', order: 2 },
  { id: 'c3', name: 'DevOps', order: 3 },
]
const skill = (id: string, name: string, categoryId: string): ProfileSkill => ({
  id,
  name,
  categoryId,
  mastery: 'Competent',
})

describe('groupSkillsByCategory', () => {
  it('группирует навыки по категориям', () => {
    const groups = groupSkillsByCategory(
      [skill('1', 'React', 'c1'), skill('2', 'Node', 'c2'), skill('3', 'Vue', 'c1')],
      categories,
    )

    expect(
      groups.map((group) => [group.name, group.skills.map((s) => s.name)]),
    ).toEqual([
      ['Frontend', ['React', 'Vue']],
      ['Backend', ['Node']],
    ])
  })

  it('пропускает категории без навыков', () => {
    const groups = groupSkillsByCategory([skill('1', 'React', 'c1')], categories)

    expect(groups.map((group) => group.id)).toEqual(['c1'])
  })

  it('сохраняет порядок категорий, а не порядок навыков', () => {
    const groups = groupSkillsByCategory(
      [skill('1', 'Node', 'c2'), skill('2', 'React', 'c1')],
      categories,
    )

    expect(groups.map((group) => group.id)).toEqual(['c1', 'c2'])
  })

  it('навыки неизвестной категории не попадают ни в одну группу', () => {
    expect(groupSkillsByCategory([skill('1', 'X', 'zzz')], categories)).toEqual([])
  })

  it('для пустых данных возвращает пустой список', () => {
    expect(groupSkillsByCategory([], categories)).toEqual([])
    expect(groupSkillsByCategory([skill('1', 'React', 'c1')], [])).toEqual([])
  })
})
