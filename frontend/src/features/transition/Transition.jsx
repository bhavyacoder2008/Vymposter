import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { loadPreferences } from '../../preferences.js'
import bear from '../../assets/avatars/bear.png'
import cat from '../../assets/avatars/cat.png'
import fox from '../../assets/avatars/fox.png'
import frog from '../../assets/avatars/frog.png'
import owl from '../../assets/avatars/owl.png'
import panda from '../../assets/avatars/panda.png'
import pigeon from '../../assets/avatars/pigeon.png'
import rabbit from '../../assets/avatars/rabbit.png'
import sheep from '../../assets/avatars/sheep.png'
import TransitionSky from './TransitionSky.jsx'
import './transition.css'

// Compensate for each PNG's transparent margins inside the same square.
const portraits = {
  Bear: { src: bear, scale: 1.55 },
  Cat: { src: cat, scale: 1.48 },
  Fox: { src: fox, scale: 1.47 },
  Frog: { src: frog, scale: 1.52 },
  Owl: { src: owl, scale: 1.45 },
  Panda: { src: panda, scale: 1.39 },
  Pigeon: { src: pigeon, scale: 1.71 },
  Rabbit: { src: rabbit, scale: 1.46 },
  Sheep: { src: sheep, scale: 1.18 },
}

const countdownSeconds = 3

function Countdown() {
  const [seconds, setSeconds] = useState(countdownSeconds)

  useEffect(() => {
    // Repeat for the standalone preview until a round can start.
    const timer = setInterval(() => {
      setSeconds(value => value === 1 ? countdownSeconds : value - 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex flex-col items-center">
      <p id="countdown-label">Game starting in</p>
      <div className="reveal-timer relative grid place-items-center" role="timer" aria-labelledby="countdown-label">
        <svg className="absolute inset-0 text-ink" viewBox="0 0 24 24" fill="none" strokeWidth="2" shapeRendering="crispEdges" aria-hidden="true">
          <defs>
            <path id="timer-track" pathLength={countdownSeconds}
              d="M12 1H15V2H17V3H19V5H21V7H22V9H23V15H22V17H21V19H19V21H17V22H15V23H9V22H7V21H5V19H3V17H2V15H1V9H2V7H3V5H5V3H7V2H9V1Z" />
          </defs>
          <use href="#timer-track" stroke="#99ecff" />
          <use key={seconds} className="timer-progress" href="#timer-track" stroke="currentColor"
            strokeDasharray={countdownSeconds} style={{ '--elapsed': countdownSeconds - seconds }} />
        </svg>
        {seconds}
      </div>
    </div>
  )
}

export default function Transition() {
  const [params] = useSearchParams()
  const [animal] = useState(() => {
    const requested = params.get('animal')?.toLowerCase()
    return Object.keys(portraits).find(name => name.toLowerCase() === requested) ?? 'Fox'
  })
  const [settings] = useState(loadPreferences)
  const { src, scale } = portraits[animal]

  return (
    <main className="animal-reveal relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden text-center leading-none text-black" data-motion={settings.motion}>
      <TransitionSky />
      <div className="reveal-portrait grid place-items-center">
        <img className="w-full" style={{ scale }} src={src} alt="" />
      </div>
      <h1>You are {animal}</h1>
      <Countdown />
    </main>
  )
}
