import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ActionButton } from '../../design-system'
import Skyline from '../home/Skyline.jsx'
import { http, errorMessage } from './http.js'
import { useRoom } from './useRoom.js'
import './room.css'

function InviteCode({ code }) {
  const [label, setLabel] = useState('Copy code')
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setLabel('Copied!')
    } catch {
      setLabel('Select code to copy')
    }
  }
  return (
    <div className="invite">
      <p>Room code</p>
      <strong className="select-all">{code}</strong>
      <button type="button" className="hover:text-sun" onClick={handleCopy} aria-live="polite">{label}</button>
    </div>
  )
}

function Roster({ players }) {
  return (
    <section className="roster">
      <h2>Players <span>{players.length} / 8</span></h2>
      <ul aria-label="Players">
        {players.map(player => (
          <li key={'player-' + player.displayName} data-connected={player.connected}>
            <span className="signal" aria-hidden="true" />
            <bdi className="min-w-0 wrap-anywhere">{player.displayName}</bdi>
            {player.isMe && <small>You</small>}
            {player.isHost && <small className="text-sun">Host</small>}
            {!player.connected && <small>Offline</small>}
          </li>
        ))}
        {Array.from({ length: 8 - players.length }, (_, index) => (
          <li className="empty" key={'empty-' + index} aria-hidden="true">+ Open seat</li>
        ))}
      </ul>
    </section>
  )
}

function Lobby({ code }) {
  const { room, status } = useRoom(code)
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const connected = status === 'connected'
  const disabled = busy || !connected
  const host = room?.players?.some(player => player.isMe && player.isHost)

  async function update(action, rounds) {
    setBusy(true)
    setError('')
    try {
      const path = '/rooms/' + code + action
      if (rounds) await http.patch(path, { rounds })
      else await http.post(path)
      if (action === '/leave') navigate('/', { replace: true })
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  if (status === 'closed' || !room) {
    return (
      <div className="room-panel text-center">
        <h1 role="status">{status === 'closed' ? 'Seat unavailable' : connectedText(status)}</h1>
        <Link className="text-2xl underline" to="/">Back to menu</Link>
      </div>
    )
  }

  return (
    <div className="room-panel">
      <header className="flex items-center justify-between gap-3">
        <h1>{room.status === 'lobby' ? 'Lobby' : 'Match started'}</h1>
        <button className="leave" disabled={busy} onClick={() => update('/leave')}>Leave room</button>
      </header>
      {!connected && <p className="room-note" role="status">{connectedText(status)}</p>}
      {error && <p className="room-note" role="alert">{error}</p>}
      {room.status === 'lobby' ? (
        <div className="lobby-grid">
          <Roster players={room.players} />
          <section className="room-settings">
            <InviteCode code={code} />
            <fieldset disabled={disabled || !host}>
              <legend>Rounds</legend>
              <div className="flex gap-2">
                {[3, 5, 7].map(rounds => (
                  <button key={rounds} aria-pressed={room.rounds === rounds}
                    onClick={() => update('', rounds)}>{rounds}</button>
                ))}
              </div>
            </fieldset>
            <p className="room-note" role="status">
              {room.players.some(p => !p.connected) ? 'Waiting for players to reconnect…'
                : room.players.length < 3 ? 'You need at least 3 players.'
                  : host ? 'Everyone is ready!' : 'Waiting for the host to start…'}
            </p>
            {host && <ActionButton disabled={disabled || !room.canStart} onClick={() => update('/start')}>Start match</ActionButton>}
          </section>
        </div>
      ) : (
        <div className="py-9 text-center">
          <p className="text-4xl text-sun">{room.rounds} rounds · 1 imposter</p>
          <p className="room-note mt-4">The roster is locked. Round play is still in development.</p>
        </div>
      )}
    </div>
  )
}

function connectedText(status) {
  return status === 'reconnecting' ? 'Reconnecting…' : 'Connecting…'
}

export default function Room() {
  const code = useParams().code.toUpperCase()
  return (
    <main className="room-scene">
      <Skyline />
      {/^[A-Z0-9]{6}$/.test(code)
        ? <Lobby key={code} code={code} />
        : <Link className="room-panel text-3xl" to="/">Invalid code · Back to menu</Link>}
    </main>
  )
}
