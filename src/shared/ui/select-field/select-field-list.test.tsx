import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SelectFieldList } from '@/shared/ui/select-field/select-field-list'

const options = [
  { value: '', label: '' },
  { value: 'a', label: 'Альфа' },
  { value: 'b', label: 'Бета' },
]

describe('SelectFieldList', () => {
  it('рендерит listbox с подписью и id', () => {
    render(
      <SelectFieldList
        id="list-1"
        label="Выбор"
        options={options}
        value=""
        onSelect={vi.fn()}
      />,
    )

    const list = screen.getByRole('listbox', { name: 'Выбор' })
    expect(list).toHaveAttribute('id', 'list-1')
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  it('отмечает выбранный вариант aria-selected', () => {
    render(
      <SelectFieldList
        id="l"
        label="Выбор"
        options={options}
        value="b"
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('option', { name: 'Бета' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('option', { name: 'Альфа' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
  })

  it('вызывает onSelect со значением по pointerdown', async () => {
    const onSelect = vi.fn()
    render(
      <SelectFieldList
        id="l"
        label="Выбор"
        options={options}
        value=""
        onSelect={onSelect}
      />,
    )

    await userEvent.click(screen.getByRole('option', { name: 'Альфа' }))

    expect(onSelect).toHaveBeenCalledWith('a')
  })

  it('пустой вариант выбирается как пустая строка и показывает неразрывный пробел', async () => {
    const onSelect = vi.fn()
    render(
      <SelectFieldList
        id="l"
        label="Выбор"
        options={options}
        value="a"
        onSelect={onSelect}
      />,
    )

    const empty = screen.getAllByRole('option')[0]
    expect(empty.textContent).toBe('\u00a0')

    await userEvent.click(empty)
    expect(onSelect).toHaveBeenCalledWith('')
  })
})
