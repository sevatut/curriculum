import { createRef } from 'react'
import { render, screen } from '@testing-library/react'

import { AvatarUpload } from '@/features/user/change-avatar/ui/avatar-upload'

function renderUpload(props: { editable: boolean; empty: boolean }) {
  return render(
    <AvatarUpload
      {...props}
      pending={false}
      inputRef={createRef<HTMLInputElement>()}
      uploadLabel="Загрузить"
      hint="подсказка"
      onPick={vi.fn()}
      onFile={vi.fn()}
    />,
  )
}

describe('AvatarUpload', () => {
  it('показывает форму загрузки, когда можно редактировать и аватара нет', () => {
    renderUpload({ editable: true, empty: true })

    expect(screen.getByRole('button', { name: /Загрузить/ })).toBeInTheDocument()
  })

  it('ничего не показывает, если редактировать нельзя', () => {
    const { container } = renderUpload({ editable: false, empty: true })

    expect(container).toBeEmptyDOMElement()
  })

  it('ничего не показывает, если аватар уже есть', () => {
    const { container } = renderUpload({ editable: true, empty: false })

    expect(container).toBeEmptyDOMElement()
  })
})
