import {
  avatarAccept,
  isAvatarDataUrl,
  readAvatarFile,
} from '@/features/user/change-avatar/model/avatar-file'

function fileOf(size: number, type: string) {
  return new File([new Uint8Array(size)], 'avatar', { type })
}

describe('avatarAccept', () => {
  it('перечисляет разрешённые типы через запятую', () => {
    expect(avatarAccept).toBe('image/png,image/jpeg,image/gif')
  })
})

describe('isAvatarDataUrl', () => {
  it.each(['image/png', 'image/jpeg', 'image/gif'])(
    'принимает data-url типа %s',
    (type) => {
      expect(isAvatarDataUrl(`data:${type};base64,AAAA`)).toBe(true)
    },
  )

  it('отклоняет строку без запятой', () => {
    expect(isAvatarDataUrl('data:image/png;base64')).toBe(false)
  })

  it('отклоняет data-url без содержимого после запятой', () => {
    expect(isAvatarDataUrl('data:image/png;base64,')).toBe(false)
  })

  it('отклоняет неподдерживаемый тип и не-base64', () => {
    expect(isAvatarDataUrl('data:image/webp;base64,AAAA')).toBe(false)
    expect(isAvatarDataUrl('data:image/png,AAAA')).toBe(false)
    expect(isAvatarDataUrl('https://x.test/a.png')).toBe(false)
  })

  it('отклоняет слишком длинную строку (больше ~500 КБ в base64)', () => {
    const tooLong = `data:image/png;base64,${'A'.repeat(700 * 1024)}`

    expect(isAvatarDataUrl(tooLong)).toBe(false)
  })

  it('принимает строку близко к лимиту', () => {
    const nearLimit = `data:image/png;base64,${'A'.repeat(600 * 1024)}`

    expect(isAvatarDataUrl(nearLimit)).toBe(true)
  })
})

describe('readAvatarFile', () => {
  it('читает допустимый файл в data-url', async () => {
    const result = await readAvatarFile(fileOf(10, 'image/png'))

    expect(result).toMatch(/^data:image\/png;base64,/)
  })

  it('отклоняет неподдерживаемый тип файла', async () => {
    await expect(readAvatarFile(fileOf(10, 'image/webp'))).rejects.toThrow('invalid')
    await expect(readAvatarFile(fileOf(10, 'text/plain'))).rejects.toThrow('invalid')
  })

  it('отклоняет файл больше 500 КБ', async () => {
    await expect(readAvatarFile(fileOf(500 * 1024 + 1, 'image/png'))).rejects.toThrow(
      'invalid',
    )
  })

  it('принимает файл ровно 500 КБ', async () => {
    await expect(readAvatarFile(fileOf(500 * 1024, 'image/jpeg'))).resolves.toMatch(
      /^data:image\/jpeg;base64,/,
    )
  })
})
