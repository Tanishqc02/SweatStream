import React from 'react'
import videoFile from '../assets/vedio.mp4'

export default function VideoPlayer(){
  return (
    <div className="ss-card">
      <div className="relative bg-black rounded overflow-hidden">
        <video 
          src={videoFile} 
          controls 
          autoPlay 
          loop
          className="w-full h-64 object-cover"
        />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="ss-muted text-sm">Instructor: Alex</div>
        <div className="text-sm text-red-500 font-semibold">● Live</div>
      </div>
    </div>
  )
}