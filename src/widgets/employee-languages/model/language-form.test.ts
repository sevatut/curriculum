import { profileLanguageSchema } from '@/widgets/employee-languages/model/language-form'

describe('profileLanguageSchema', () => {
  it('принимает название и допустимый уровень', () => {
    expect(
      profileLanguageSchema.parse({ name: ' English ', proficiency: 'B2' }),
    ).toEqual({
      name: 'English',
      proficiency: 'B2',
    })
  })

  it.each(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Native'])(
    'принимает уровень %s',
    (level) => {
      expect(
        profileLanguageSchema.safeParse({ name: 'English', proficiency: level })
          .success,
      ).toBe(true)
    },
  )

  it('пустое название даёт required', () => {
    const result = profileLanguageSchema.safeParse({ name: '  ', proficiency: 'A1' })

    expect(result.error?.issues[0].message).toBe('required')
  })

  it('неизвестный уровень даёт required', () => {
    const result = profileLanguageSchema.safeParse({
      name: 'English',
      proficiency: 'D9',
    })

    expect(result.error?.issues[0].message).toBe('required')
  })
})
