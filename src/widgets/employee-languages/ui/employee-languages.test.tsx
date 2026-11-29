import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { deleteEmployeeLanguages } from '@/widgets/employee-languages/api/delete-employee-languages'
import { EmployeeLanguages } from '@/widgets/employee-languages'

vi.mock('@/widgets/employee-languages/api/delete-employee-languages', () => ({
  deleteEmployeeLanguages: vi.fn(),
}))

vi.mock('@/widgets/employee-languages/ui/language-dialogs', () => ({
  LanguageDialogs: (props: {
    editing: { name: string } | null
    adding: boolean
    available: { name: string }[]
    onCloseEditing: () => void
    onCloseAdding: () => void
  }) => (
    <div>
      {props.editing && (
        <div data-testid="editing">
          редактируется {props.editing.name}
          <button onClick={props.onCloseEditing}>закрыть редактирование</button>
        </div>
      )}
      {props.adding && (
        <div data-testid="adding">
          доступно: {props.available.map((language) => language.name).join(', ')}
          <button onClick={props.onCloseAdding}>закрыть добавление</button>
        </div>
      )}
    </div>
  ),
}))

const remove = vi.mocked(deleteEmployeeLanguages)

const languages = [
  { id: 'l1', name: 'English', proficiency: 'B2' as const },
  { id: 'l2', name: 'Russian', proficiency: 'Native' as const },
]
const catalog = [
  { id: 'en', name: 'English', native_name: 'English', iso2: 'en' },
  { id: 'ru', name: 'Russian', native_name: 'Русский', iso2: 'ru' },
  { id: 'de', name: 'German', native_name: 'Deutsch', iso2: 'de' },
]

function renderWidget(
  props: Partial<React.ComponentProps<typeof EmployeeLanguages>> = {},
) {
  return render(
    <EmployeeLanguages
      lng="en"
      userId="u1"
      languages={languages}
      catalog={catalog}
      editable
      {...props}
    />,
  )
}

const entryButton = (name: string) =>
  screen.getByRole('button', { name: new RegExp(`^${name} —`) })

describe('EmployeeLanguages', () => {
  beforeEach(() => {
    remove.mockResolvedValue({})
  })

  describe('просмотр', () => {
    it('показывает список языков', () => {
      renderWidget()

      expect(screen.getAllByRole('group')).toHaveLength(2)
    })

    it('без языков показывает «пусто»', () => {
      renderWidget({ languages: [] })

      expect(screen.getByText('languages.empty')).toBeInTheDocument()
    })

    it('в режиме только чтения нет кнопок действий и открытия', () => {
      renderWidget({ editable: false })

      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })
  })

  describe('редактирование', () => {
    it('клик по языку открывает редактирование, закрытие скрывает его', async () => {
      renderWidget()

      await userEvent.click(entryButton('Russian'))
      expect(screen.getByTestId('editing')).toHaveTextContent('редактируется Russian')

      await userEvent.click(
        screen.getByRole('button', { name: 'закрыть редактирование' }),
      )
      expect(screen.queryByTestId('editing')).not.toBeInTheDocument()
    })
  })

  describe('добавление', () => {
    it('кнопка «Добавить» открывает диалог и передаёт только доступные языки', async () => {
      renderWidget()

      await userEvent.click(screen.getByRole('button', { name: 'languages.add' }))

      expect(screen.getByTestId('adding')).toHaveTextContent('доступно: German')
    })

    it('закрытие диалога скрывает его', async () => {
      renderWidget()

      await userEvent.click(screen.getByRole('button', { name: 'languages.add' }))
      await userEvent.click(screen.getByRole('button', { name: 'закрыть добавление' }))

      expect(screen.queryByTestId('adding')).not.toBeInTheDocument()
    })

    it('если все языки каталога уже добавлены, кнопка «Добавить» заблокирована', () => {
      renderWidget({ catalog: catalog.slice(0, 2) })

      expect(screen.getByRole('button', { name: 'languages.add' })).toBeDisabled()
    })

    it('при пустом списке языков кнопка «Удалить» заблокирована', () => {
      renderWidget({ languages: [] })

      expect(screen.getByRole('button', { name: 'languages.remove' })).toBeDisabled()
    })
  })

  describe('удаление', () => {
    async function startRemoving() {
      await userEvent.click(screen.getByRole('button', { name: 'languages.remove' }))
    }
    const deleteButton = () => screen.getByRole('button', { name: /languages\.delete/ })

    it('входит в режим выбора: языки становятся переключателями, «Удалить» заблокировано', async () => {
      renderWidget()

      await startRemoving()

      expect(entryButton('English')).toHaveAttribute('aria-pressed', 'false')
      expect(deleteButton()).toBeDisabled()
      expect(
        screen.getByRole('button', { name: 'languages.cancel' }),
      ).toBeInTheDocument()
    })

    it('выбор языков включает кнопку и показывает счётчик, повторный клик снимает выбор', async () => {
      renderWidget()
      await startRemoving()

      await userEvent.click(entryButton('English'))
      await userEvent.click(entryButton('Russian'))
      expect(deleteButton()).toBeEnabled()
      expect(deleteButton()).toHaveTextContent('2')

      await userEvent.click(entryButton('English'))
      expect(deleteButton()).toHaveTextContent('1')
      expect(entryButton('English')).toHaveAttribute('aria-pressed', 'false')
    })

    it('удаление вызывает deleteEmployeeLanguages с выбранными названиями и выходит из режима', async () => {
      renderWidget()
      await startRemoving()

      await userEvent.click(entryButton('English'))
      await userEvent.click(entryButton('Russian'))
      await userEvent.click(deleteButton())

      await vi.waitFor(() =>
        expect(
          screen.getByRole('button', { name: 'languages.add' }),
        ).toBeInTheDocument(),
      )
      expect(remove).toHaveBeenCalledWith('en', 'u1', ['English', 'Russian'])
    })

    it('ошибка сервера показывается, режим выбора сохраняется', async () => {
      remove.mockResolvedValue({ error: 'forbidden' })
      renderWidget()
      await startRemoving()

      await userEvent.click(entryButton('English'))
      await userEvent.click(deleteButton())

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'languages.errorForbidden',
      )
      expect(
        screen.getByRole('button', { name: 'languages.cancel' }),
      ).toBeInTheDocument()
      expect(entryButton('English')).toHaveAttribute('aria-pressed', 'true')
    })

    it('отмена сбрасывает выбор и ошибку и возвращает обычный режим', async () => {
      remove.mockResolvedValue({ error: 'generic' })
      renderWidget()
      await startRemoving()
      await userEvent.click(entryButton('English'))
      await userEvent.click(deleteButton())
      await screen.findByRole('alert')

      await userEvent.click(screen.getByRole('button', { name: 'languages.cancel' }))

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      await startRemoving()
      expect(entryButton('English')).toHaveAttribute('aria-pressed', 'false')
    })

    it('пока идёт удаление, кнопки заблокированы', async () => {
      let finish: (value: { error?: never }) => void = () => {}
      remove.mockImplementation(() => new Promise((resolve) => (finish = resolve)))
      renderWidget()
      await startRemoving()

      await userEvent.click(entryButton('English'))
      await userEvent.click(deleteButton())
      await vi.waitFor(() =>
        expect(screen.getByRole('button', { name: 'languages.cancel' })).toBeDisabled(),
      )

      await act(async () => finish({}))
    })
  })
})
