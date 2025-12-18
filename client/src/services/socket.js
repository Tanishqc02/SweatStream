import { io } from 'socket.io-client'

// Exported socket and function to connect with query params
export let socket = null

export function connectSocket({ sessionId = 'class-1', userId = 'u_guest', name = 'Guest' } = {}){
  if (socket) return socket
  socket = io('http://localhost:3000', { query: { sessionId, userId, name } })
  socket.on('connect', ()=> console.log('socket connected', socket.id))
  socket.on('disconnect', ()=> console.log('socket disconnected'))
  return socket
}
