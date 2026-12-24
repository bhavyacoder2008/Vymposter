export class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function notFound(req, res) {
  res.status(404).json({ code: 'NOT_FOUND', message: 'Route not found.' })
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof ApiError) {
    return res.status(error.status).json({ code: error.code, message: error.message })
  }
  if (error instanceof URIError && error.status === 400) {
    return res.status(400).json({ code: 'INVALID_PATH', message: 'Invalid URL encoding.' })
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ code: 'BODY_TOO_LARGE', message: 'Request body too large.' })
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ code: 'INVALID_JSON', message: 'Invalid JSON body.' })
  }
  if (error.status === 415) {
    return res.status(415).json({ code: 'UNSUPPORTED_ENCODING', message: 'Unsupported request encoding.' })
  }

  console.error('Request failed', error.code ?? error.name)
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Something went wrong.' })
}
