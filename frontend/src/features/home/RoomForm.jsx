import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ActionButton, ChoiceGroup, TextField } from '../../design-system'
import { http, errorMessage } from '../room/http.js'

export default function RoomForm({ mode }) {
  const creating = mode === 'create'
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [currentRoom, setCurrentRoom] = useState(null)
  const controller = useRef(null)

  useEffect(() => () => controller.current?.abort(), [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    const displayName = data.get('displayName').trim()
    if (!displayName) return setError('Enter your display name.')
    const code = data.get('code')?.toUpperCase()
    setPending(true)
    setError('')
    setCurrentRoom(null)
    controller.current = new AbortController()
    const signal = AbortSignal.any([controller.current.signal, AbortSignal.timeout(10000)])
    try {
      const { data: session } = await http.post('/sessions', undefined, { signal })
      if (session.roomCode) {
        if (session.roomCode === code) return navigate('/room/' + code)
        setCurrentRoom(session.roomCode)
        return
      }
      const path = creating ? '/rooms' : '/rooms/' + code + '/join'
      const body = creating ? { displayName, rounds: Number(data.get('rounds')) } : { displayName }
      const { data: room } = await http.post(path, body, { signal })
      navigate('/room/' + room.code)
    } catch (error) {
      if (signal.reason?.name !== 'AbortError') setError(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="console-form" aria-busy={pending}>
      <TextField label="Display name" name="displayName" required maxLength={24} autoComplete="nickname" />
      {creating ? (
        <ChoiceGroup label="Rounds" name="rounds" options={[3, 5, 7]} defaultValue={5} />
      ) : (
        <TextField label="Room code" className="uppercase" name="code" placeholder="------"
          required pattern="[a-zA-Z0-9]{6}" maxLength={6} title="Enter six letters or digits."
          autoComplete="off" autoCapitalize="characters" spellCheck={false} />
      )}
      {currentRoom && (
        <p role="status">Already playing. <Link className="text-sun underline" to={'/room/' + currentRoom}>Return to {currentRoom}</Link></p>
      )}
      {error && <p role="alert" className="font-sans">{error}</p>}
      <ActionButton type="submit" className="mt-6 disabled:opacity-60" disabled={pending}>
        {pending ? 'Connecting…' : creating ? 'Create Room' : 'Join Room'}
      </ActionButton>
    </form>
  )
}
