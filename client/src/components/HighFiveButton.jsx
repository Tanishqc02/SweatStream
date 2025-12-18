import React from 'react'
import { socket } from '../services/socket'

export default function HighFiveButton(){
  function sendHighFive(){
    if (socket && socket.connected) {
      socket.emit('highfive', { fromUserId: 'you', toUserId: null, name: 'You' })
    }
  }
  return (
    <div className="mt-3">
      <button onClick={sendHighFive} className="px-4 py-2 bg-white text-black rounded-full font-semibold shadow hover:bg-gray-200 transition-all">
        ✋ High Five
      </button>
    </div>
  )
}