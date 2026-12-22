export function SoundIcon({ muted }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M1 7h4V6h1V5h2V4h1V3h2v14H9v-1H8v-1H6v-1H5v-1H1Z" />
      {muted ? (
        <path d="m13 8 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.8" />
      ) : (
        <path d="M13 6h1v1h1v6h-1v1h-1v-2h1V8h-1zM16 3h1v1h1v2h1v8h-1v2h-1v1h-1v-3h1V6h-1z" />
      )}
    </svg>
  )
}

export function SettingsIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M8 1h4v2h2V2h2v2h2v2h-1v2h2v4h-2v2h1v2h-2v2h-2v-1h-2v2H8v-2H6v1H4v-2H2v-2h1v-2H1V8h2V6H2V4h2V2h2v1h2zM8 6v1H7v1H6v4h1v1h1v1h4v-1h1v-1h1V8h-1V7h-1V6z" />
    </svg>
  )
}
