import { render, screen } from '@testing-library/react'

import { LanguageDialogs } from '@/widgets/employee-languages/ui/language-dialogs'

vi.mock('@/widgets/employee-languages/ui/update-language-modal', () => ({
  UpdateLanguageModal: (props: {
    language: { name: string }
    userId: string
    lng: string
  }) => (
    <div role="dialog">
      редактирование {props.language.name} ({props.lng}/{props.userId})
    </div>
  ),
}))

vi.mock('@/widgets/employee-languages/ui/add-language-modal', () => ({
  AddLanguageModal: (props: { available: unknown[]; userId: string; lng: string }) => (
    <div role="dialog">
      добавление, доступно {props.available.length} ({props.lng}/{props.userId})
    </div>
  ),
}))

const base = {
  lng: 'en',
  userId: 'u1',
  onCloseEditing: vi.fn(),
  onCloseAdding: vi.fn(),
}
const available = [{ id: 'de', name: 'German', native_name: 'Deutsch', iso2: 'de' }]

describe('LanguageDialogs', () => {
  it('без editing и adding ничего не показывает', () => {
    const { container } = render(
      <LanguageDialogs {...base} editing={null} adding={false} available={available} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('при editing показывает модалку редактирования', () => {
    render(
      <LanguageDialogs
        {...base}
        editing={{ id: 'l1', name: 'English', proficiency: 'B2' }}
        adding={false}
        available={available}
      />,
    )

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'редактирование English (en/u1)',
    )
  })

  it('при adding показывает модалку добавления с доступными языками', () => {
    render(<LanguageDialogs {...base} editing={null} adding available={available} />)

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'добавление, доступно 1 (en/u1)',
    )
  })

  it('может показывать обе модалки одновременно', () => {
    render(
      <LanguageDialogs
        {...base}
        editing={{ id: 'l1', name: 'English', proficiency: 'B2' }}
        adding
        available={available}
      />,
    )

    expect(screen.getAllByRole('dialog')).toHaveLength(2)
  })
})
