import axios from 'axios'

const fallbackMessage = 'Cannot reach the game server. Try again.'

export const http = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
})

http.interceptors.response.use(response => {
  if (response.status === 204) return response
  // Axios can return raw text when the server sends invalid JSON.
  if (!response.data || typeof response.data !== 'object') throw new Error(fallbackMessage)
  return response
})

export function errorMessage(error) {
  return error.response?.data?.message || fallbackMessage
}
