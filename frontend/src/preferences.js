export function loadPreferences() {
  const defaults = { volume: 50, muted: false, motion: true }
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem('vymposter.settings')) }
  } catch {
    return defaults
  }
}
