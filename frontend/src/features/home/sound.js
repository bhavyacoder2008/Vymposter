let audio

export function playChime(volume) {
  if (!volume || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()

  const start = audio.currentTime
  const gain = audio.createGain()
  const tone = audio.createOscillator()
  tone.type = 'square'
  tone.frequency.setValueAtTime(523, start)
  tone.frequency.setValueAtTime(784, start + 0.065)
  gain.gain.setValueAtTime(volume * 0.0008, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)
  tone.connect(gain).connect(audio.destination)
  tone.start(start)
  tone.stop(start + 0.19)
}
