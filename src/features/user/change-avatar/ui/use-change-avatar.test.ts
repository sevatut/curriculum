import { act, renderHook } from '@testing-library/react'

import {
  deleteAvatarAction,
  uploadAvatarAction,
} from '@/features/user/change-avatar/api/change-avatar-action'
import { readAvatarFile } from '@/features/user/change-avatar/model/avatar-file'
import { useChangeAvatar } from '@/features/user/change-avatar/ui/use-change-avatar'

vi.mock('@/features/user/change-avatar/api/change-avatar-action', () => ({
  uploadAvatarAction: vi.fn(),
  deleteAvatarAction: vi.fn(),
}))

vi.mock('@/features/user/change-avatar/model/avatar-file', () => ({
  readAvatarFile: vi.fn(),
}))

const upload = vi.mocked(uploadAvatarAction)
const remove = vi.mocked(deleteAvatarAction)
const readFile = vi.mocked(readAvatarFile)

const file = new File(['x'], 'a.png', { type: 'image/png' })
const dataUrl = 'data:image/png;base64,AAAA'

describe('useChangeAvatar', () => {
  beforeEach(() => {
    readFile.mockResolvedValue(dataUrl)
    upload.mockResolvedValue({})
    remove.mockResolvedValue({})
  })

  it('начальное состояние: нет ошибки и загрузки', () => {
    const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

    expect(result.current.pending).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.inputRef.current).toBeNull()
  })

  describe('pickFile', () => {
    it('кликает по скрытому input', () => {
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))
      const click = vi.fn()
      result.current.inputRef.current = { click } as unknown as HTMLInputElement

      act(() => result.current.pickFile())

      expect(click).toHaveBeenCalledTimes(1)
    })

    it('не падает, если input ещё не привязан', () => {
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      expect(() => act(() => result.current.pickFile())).not.toThrow()
    })
  })

  describe('onFile', () => {
    it('без файла ничего не делает', async () => {
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      await act(async () => result.current.onFile(undefined))

      expect(readFile).not.toHaveBeenCalled()
      expect(upload).not.toHaveBeenCalled()
    })

    it('читает файл и загружает его с lng и userId', async () => {
      const { result } = renderHook(() => useChangeAvatar('ru', 'u42'))

      await act(async () => result.current.onFile(file))

      expect(readFile).toHaveBeenCalledWith(file)
      expect(upload).toHaveBeenCalledWith('ru', 'u42', dataUrl)
      expect(result.current.error).toBeNull()
    })

    it('если файл не прошёл проверку, ставит ошибку invalid и не вызывает сервер', async () => {
      readFile.mockRejectedValue(new Error('invalid'))
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      await act(async () => result.current.onFile(file))

      expect(result.current.error).toBe('invalid')
      expect(upload).not.toHaveBeenCalled()
    })

    it('сохраняет ошибку, вернувшуюся с сервера', async () => {
      upload.mockResolvedValue({ error: 'forbidden' })
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      await act(async () => result.current.onFile(file))

      expect(result.current.error).toBe('forbidden')
    })

    it('успешная загрузка сбрасывает прошлую ошибку', async () => {
      upload.mockResolvedValueOnce({ error: 'generic' })
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      await act(async () => result.current.onFile(file))
      expect(result.current.error).toBe('generic')

      await act(async () => result.current.onFile(file))
      expect(result.current.error).toBeNull()
    })

    it('во время загрузки pending=true, а pickFile не открывает диалог', async () => {
      let finish: (value: { error?: never }) => void = () => {}
      upload.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))
      const click = vi.fn()
      result.current.inputRef.current = { click } as unknown as HTMLInputElement

      await act(async () => {
        result.current.onFile(file)
      })
      expect(result.current.pending).toBe(true)

      act(() => result.current.pickFile())
      expect(click).not.toHaveBeenCalled()

      await act(async () => finish({}))
      expect(result.current.pending).toBe(false)
    })
  })

  describe('onDelete', () => {
    it('вызывает deleteAvatarAction(lng, userId)', async () => {
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      await act(async () => result.current.onDelete())

      expect(remove).toHaveBeenCalledWith('en', 'u1')
      expect(result.current.error).toBeNull()
    })

    it('сохраняет ошибку удаления', async () => {
      remove.mockResolvedValue({ error: 'generic' })
      const { result } = renderHook(() => useChangeAvatar('en', 'u1'))

      await act(async () => result.current.onDelete())

      expect(result.current.error).toBe('generic')
    })
  })
})
