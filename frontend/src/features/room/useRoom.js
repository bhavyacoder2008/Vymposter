import { useEffect, useState } from 'react'
import { api } from './api.js'

export function useRoom(code) {
  const [room, setRoom] = useState(null)
  const [status, setStatus] = useState('connecting')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let socket
    let retry
    let delay = 500

    async function reconnect(event) {
      if (signal.aborted) return
      if (event.code === 4001) return setStatus('closed')
      setStatus('reconnecting')
      // Browsers hide an upgrade rejection's HTTP status. Check membership before retrying.
      try {
        await api('/rooms/' + code, { signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]) })
      } catch (error) {
        if ([400, 401, 403, 404].includes(error.status)) return setStatus('closed')
      }
      if (signal.aborted) return
      retry = setTimeout(connect, delay)
      delay = Math.min(5000, delay * 2)
    }

    function connect() {
      const url = new URL('/ws', location.href)
      url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
      url.searchParams.set('room', code)
      socket = new WebSocket(url)
      socket.onmessage = event => {
        if (signal.aborted) return
        const message = JSON.parse(event.data)
        if (message.type !== 'room.snapshot' || message.room?.code !== code) return
        const next = message.room
        setRoom(previous => previous && previous.publicSeq > next.publicSeq ? previous : next)
        setStatus('connected')
        delay = 500
      }
      socket.onclose = reconnect
    }

    connect()
    return () => {
      controller.abort()
      clearTimeout(retry)
      socket.close()
    }
  }, [code])

  return { room, status }
}
