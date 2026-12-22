import { useState } from 'react'
import { ActionButton, ChoiceGroup, TextField } from '../../design-system'

export default function RoomForm({ mode, onClose }) {
  const creating = mode === 'create'
  const [preview, setPreview] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPreview({
      name: data.get('name').trim(),
      code: creating ? 'VYM123' : data.get('code').toUpperCase(),
      rounds: data.get('rounds'),
    })
  }

  if (preview) {
    return (
      <div className="space-y-5 text-center text-2xl" role="status">
        <p>Room code <span className="block text-5xl tracking-widest text-sun">{preview.code}</span></p>
        <p className="break-words">{preview.name}{creating && ` · Host · ${preview.rounds} rounds`}</p>
        <p className="font-sans text-sm">Local preview only. No multiplayer room was created or joined.</p>
        <ActionButton onClick={onClose}>Back to Menu</ActionButton>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-2xl">
      <TextField label="Display name" name="name" maxLength={24} pattern=".*\S.*" required
        title="Enter a name with at least one non-space character." />
      {creating ? (
        <ChoiceGroup label="Rounds" name="rounds" options={[3, 5, 7]} defaultValue={5} />
      ) : (
        <TextField label="Room code" className="uppercase" name="code" required
          pattern="[a-zA-Z0-9]+" maxLength={12} title="Enter letters or digits." autoComplete="off" />
      )}
      <p className="font-sans text-sm text-sky-100">Local preview only. Multiplayer isn’t connected yet.</p>
      <ActionButton type="submit">Preview Room</ActionButton>
    </form>
  )
}
