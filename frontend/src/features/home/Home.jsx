import { useState, useSyncExternalStore } from 'react'
import artwork from '../../assets/daylight.png'
import portraitArt from '../../assets/portrait.png'
import HomeDialog from './HomeDialog.jsx'
import { IconButton, MenuButton, SettingsIcon, SoundIcon } from '../../design-system'
import RooftopCast from './RooftopCast.jsx'
import Skyline from './Skyline.jsx'
import { playChime } from './sound.js'
import './home.css'
import './portrait.css'

function mediaPreference(query) {
  const media = window.matchMedia(query)
  return {
    subscribe(listener) {
      media.addEventListener('change', listener)
      return () => media.removeEventListener('change', listener)
    },
    matches: () => media.matches,
  }
}

const reducedMotion = mediaPreference('(prefers-reduced-motion: reduce)')
const portraitMode = mediaPreference('(orientation: portrait)')

function loadPreferences() {
  const defaults = { volume: 50, muted: false, motion: true }
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem('vymposter.settings')) }
  } catch {
    return defaults
  }
}

export default function Home() {
  const [panel, setPanel] = useState(null)
  const [settings, setSettings] = useState(loadPreferences)
  const reduce = useSyncExternalStore(reducedMotion.subscribe, reducedMotion.matches)
  const portrait = useSyncExternalStore(portraitMode.subscribe, portraitMode.matches)
  const motion = settings.motion && !reduce
  const silent = settings.muted || !settings.volume

  function updateSettings(changes) {
    const next = { ...settings, ...changes }
    setSettings(next)
    try {
      localStorage.setItem('vymposter.settings', JSON.stringify(next))
    } catch {
      // Preferences still work for this session if storage is disabled.
    }
  }

  function toggleSound() {
    const volume = settings.volume || 50
    updateSettings({ muted: !silent, volume })
    if (silent) playChime(volume)
  }

  function openPanel(name) {
    if (!silent) playChime(settings.volume)
    setPanel(name)
  }

  return (
    <main className="home relative isolate mx-auto flex min-h-dvh flex-col overflow-hidden" data-motion={motion}>
      <header className="utilities absolute right-[1.2%] top-[1cqw] z-10 flex gap-[0.9cqw]">
        <IconButton label={silent ? 'Unmute sound' : 'Mute sound'} onClick={toggleSound}>
          <SoundIcon muted={silent} />
        </IconButton>
        <IconButton label="Settings" onClick={() => openPanel('settings')}>
          <SettingsIcon />
        </IconButton>
      </header>

      <div className="sky relative flex flex-col items-center">
        <Skyline portrait={portrait} />
        <h1 className="title-art shrink-0">
          <span className="sr-only">Vymposter</span>
          {portrait ? (
            <svg viewBox="36 126 870 181.25" aria-hidden="true">
              <clipPath id="mobile-wordmark">
                <path d="M42 171H66V160H85V144H96V160H117V169H191L205 192L218 169H284L301 193L317 169H420L441 188L459 169H501L527 191L546 169H839V160H856V144H868V160H888V174H878L892 192V240L881 249L899 268V307H850L839 292H832V307H774V303H741V301H692V226H685V290H630V226H616V273L596 301H542L524 285L507 301H454L433 272V241L414 263H396V301H313V277H284V301H235V258L218 294H171V251L162 230L124 304H80L42 202Z" />
              </clipPath>
              <image href={portraitArt} width="941" height="1672" clipPath="url(#mobile-wordmark)" />
            </svg>
          ) : (
            <svg viewBox="386 122 900 187.5" aria-hidden="true">
              <clipPath id="wordmark">
                <path d="M391 167H420V160H441V140H449V160H470V166H551L563 193L577 166H650L662 193L680 166H793L805 182L822 166H874L895 184L916 166H1206V159H1228V140H1236V160H1255V167H1246L1263 190V234L1251 245L1272 272V303H1266V309H1226V303L1207 286L1200 307H1161V302H1118V298H1073L1067 219H1053L1057 285H1050V295H1008L1003 274V219H985V270L959 295H905L887 278L868 295H817L792 269V249L755 260V286L748 295H673L667 288V266H641V288L633 295H595V252L575 293H532L512 224L480 294H474V302H431V296L391 207Z" />
              </clipPath>
              <image href={artwork} width="1672" height="941" clipPath="url(#wordmark)" />
            </svg>
          )}
        </h1>
        <p className="tagline">One AI. Spot the imposter.</p>
        <RooftopCast motion={motion} portrait={portrait} />
      </div>
      <nav className="wall relative flex flex-1 flex-col items-center" aria-label="Main menu">
        <div className="actions relative flex items-center justify-center">
          <MenuButton primary onClick={() => openPanel('create')}>Create Room</MenuButton>
          <MenuButton onClick={() => openPanel('join')}>Join Room</MenuButton>
        </div>
        <button type="button" className="guide arcade-action relative flex items-center gap-[0.3em] leading-none hover:text-sun" onClick={() => openPanel('help')}>
          <span aria-hidden="true" className="book" />
          How to Play
        </button>
      </nav>
      {panel && (
        <HomeDialog
          panel={panel}
          settings={settings}
          onSettingsChange={updateSettings}
          onClose={() => setPanel(null)}
        />
      )}
    </main>
  )
}
