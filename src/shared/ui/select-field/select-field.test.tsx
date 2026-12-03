import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SelectField } from '@/shared/ui/select-field/select-field'

const options = [
  { value: 'junior', label: 'Junior' },
  { value: 'senior', label: 'Senior' },
]

function renderSelect(props: Partial<React.ComponentProps<typeof SelectField>> = {}) {
  return render(
    <SelectField label="Уровень" name="level" options={options} {...props} />,
  )
}

function hiddenInput(container: HTMLElement) {
  return container.querySelector('input[type="hidden"]') as HTMLInputElement
}

describe('SelectField', () => {
  it('рендерит триггер, закрытый по умолчанию', () => {
    renderSelect()

    const trigger = screen.getByRole('button', { name: 'Уровень' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('показывает defaultValue в триггере и скрытом поле формы', () => {
    const { container } = renderSelect({ defaultValue: 'senior' })

    expect(screen.getByRole('button', { name: 'Уровень' })).toHaveTextContent('Senior')
    expect(hiddenInput(container)).toHaveValue('senior')
    expect(hiddenInput(container)).toHaveAttribute('name', 'level')
  })

  it('без defaultValue значение пустое', () => {
    const { container } = renderSelect()

    expect(hiddenInput(container)).toHaveValue('')
  })

  it('открывает список по клику и показывает пустой вариант при allowEmpty', async () => {
    renderSelect()

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))

    expect(screen.getByRole('button', { name: 'Уровень' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  it('при allowEmpty=false пустого варианта нет', async () => {
    renderSelect({ allowEmpty: false })

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))

    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('выбор варианта обновляет значение, закрывает список и вызывает onValueChange', async () => {
    const onValueChange = vi.fn()
    const { container } = renderSelect({ onValueChange })

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))
    await userEvent.click(screen.getByRole('option', { name: 'Senior' }))

    expect(hiddenInput(container)).toHaveValue('senior')
    expect(onValueChange).toHaveBeenCalledWith('senior')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Уровень' })).toHaveTextContent('Senior')
  })

  it('выбор пустого варианта сбрасывает значение', async () => {
    const onValueChange = vi.fn()
    const { container } = renderSelect({ defaultValue: 'junior', onValueChange })

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))
    await userEvent.click(screen.getAllByRole('option')[0])

    expect(hiddenInput(container)).toHaveValue('')
    expect(onValueChange).toHaveBeenCalledWith('')
  })

  it('повторный клик по триггеру закрывает список', async () => {
    renderSelect()
    const trigger = screen.getByRole('button', { name: 'Уровень' })

    await userEvent.click(trigger)
    await userEvent.click(trigger)

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('Escape закрывает список', async () => {
    renderSelect()

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))
    fireEvent.keyDown(screen.getByRole('button', { name: 'Уровень' }), {
      key: 'Escape',
    })

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('Escape не доходит до родителя, когда список открыт', async () => {
    const onParentKeyDown = vi.fn()
    render(
      <div onKeyDown={onParentKeyDown}>
        <SelectField label="Уровень" name="level" options={options} />
      </div>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))
    fireEvent.keyDown(screen.getByRole('button', { name: 'Уровень' }), {
      key: 'Escape',
    })

    expect(onParentKeyDown).not.toHaveBeenCalled()
  })

  it('pointerdown вне компонента закрывает список', async () => {
    render(
      <div>
        <SelectField label="Уровень" name="level" options={options} />
        <button>снаружи</button>
      </div>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Уровень' }))
    await userEvent.click(screen.getByRole('button', { name: 'снаружи' }))

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('disabled блокирует открытие', async () => {
    renderSelect({ disabled: true })

    const trigger = screen.getByRole('button', { name: 'Уровень' })
    expect(trigger).toBeDisabled()
    await userEvent.click(trigger)

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('добавляет className на корневой элемент', () => {
    const { container } = renderSelect({ className: 'extra' })

    expect(container.firstChild).toHaveClass('extra')
  })
})
