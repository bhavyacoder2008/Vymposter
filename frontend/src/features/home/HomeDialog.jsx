import { Dialog } from '../../design-system'
import RoomForm from './RoomForm.jsx'
import { playChime } from './sound.js'

const titles = {
  create: 'Create Room',
  join: 'Join Room',
  settings: 'Settings',
  help: 'How to Play',
}

export default function HomeDialog({ panel, settings, onSettingsChange, onClose }) {
  const isRoom = panel === 'create' || panel === 'join'

  return (
    <Dialog title={titles[panel]} variant={isRoom ? 'console' : 'standard'} onClose={onClose}>
      {panel === 'help' && (
        <div className="space-y-4 font-sans text-base leading-snug">
          <p>Gather 3–8 friends. One AI joins you in disguise. Everyone gets a new alias each round.</p>
          <ol className="space-y-3">
            <li><strong className="text-sun">Answer · 30s</strong> — Write a private answer to the prompt in 150 characters or fewer.</li>
            <li><strong className="text-sun">Read · 15s</strong> — Compare everyone’s answers.</li>
            <li><strong className="text-sun">Discuss · 60s</strong> — Question suspicious stories and defend your own.</li>
            <li><strong className="text-sun">Vote · 15s</strong> — Pick who you think is the AI. The AI votes too and escapes unless it alone gets the most votes.</li>
          </ol>
          <p>Earn 100 points for spotting the AI and 25 if nobody votes for you. Miss your answer and you score zero. The AI gets 100 for escaping.</p>
        </div>
      )}
      {panel === 'settings' && (
        <div className="space-y-5 text-2xl">
          <label className="block">
            Sound effects · {settings.muted ? 0 : settings.volume}%
            <input
              className="block h-10 w-full accent-sun"
              type="range" min="0" max="100"
              value={settings.muted ? 0 : settings.volume}
              onChange={event => onSettingsChange({ volume: event.target.valueAsNumber, muted: false })}
              onPointerUp={event => playChime(event.currentTarget.valueAsNumber)}
            />
          </label>
          <label className="flex items-center justify-between">
            Menu animations
            <input type="checkbox" className="size-6 accent-sun" checked={settings.motion}
              onChange={event => onSettingsChange({ motion: event.target.checked })} />
          </label>
        </div>
      )}
      {isRoom && <RoomForm mode={panel} onClose={onClose} />}
    </Dialog>
  )
}
