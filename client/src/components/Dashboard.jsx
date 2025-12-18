import React, { useEffect, useState } from 'react'
import { socket } from '../services/socket'

// Simulates effort and sends metric events
export default function Dashboard(){
  const [effort, setEffort] = useState(20)
  const [heartRate, setHeartRate] = useState(80 + Math.floor(Math.random() * 41)) // Random value between 80-120
  
  useEffect(()=>{
    const id = setInterval(()=>{
      const delta = (Math.random() - 0.4) * 6
      setEffort(e => {
        const next = Math.max(0, Math.min(100, Math.round((e + delta)*10)/10))
        // emit metric
        if (socket && socket.connected) socket.emit('metric', { effort: next })
        return next
      })
      
      // Update heart rate with a value between 80-120
      setHeartRate(80 + Math.floor(Math.random() * 41))
    }, 1200)
    return ()=> clearInterval(id)
  },[])

  return (
    <div className="ss-card">
      <h3 className="text-lg font-medium text-white">Your Dashboard</h3>
      <div className="mt-2 flex items-center justify-between">  
        <div className="ss-muted">Effort:</div>
        <div className="text-xl font-bold text-white">{effort}</div>
      </div>
      <div className="h-3 rounded mt-3 overflow-hidden bg-gray-700">
        <div style={{ width: `${effort}%` }} className="h-full bg-white transition-all" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="text-sm ss-muted">Heart rate: {heartRate} BPM</div>
        <div className="text-sm ss-muted">Cadence: —</div>
      </div>
    </div>
  )
}