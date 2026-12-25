export async function api(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch('/api/v1' + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(body),
    signal: signal ?? AbortSignal.timeout(10000),
  })
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    const error = new Error(data?.message || 'Cannot reach the game server. Try again.')
    error.status = response.status
    throw error
  }
  return data
}

export function errorMessage(error) {
  return error.status ? error.message : 'Cannot reach the game server. Try again.'
}
