import React, { useEffect, useState } from 'react'
import { connectSocket, socket } from '../services/socket'
import VideoPlayer from './VideoPlayer'
import Dashboard from './Dashboard'
import HighFiveButton from './HighFiveButton'
import videoPreview from '../assets/vedio1.mp4'

// Base URL for API requests
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

/**
 * Class Session Component
 * 
 * This component represents an active fitness class session.
 * It displays the video player, user dashboard, leaderboard, and activity feed.
 * It connects to the WebSocket server to receive real-time updates.
 */
export default function ClassSession(){
  // State for activity feed
  const [activityFeed, setActivityFeed] = useState([])
  // State for timer
  const [elapsedTime, setElapsedTime] = useState(0) // in seconds
  const [timerActive, setTimerActive] = useState(true)

  /**
   * Initialize WebSocket connection when component mounts
   */
  useEffect(() => {
    // Get current user info from localStorage
    const localUserId = localStorage.getItem('userId')
    const localUsername = localStorage.getItem('username')
    
    // Connect to socket with actual username (not "You")
    const socketName = localUsername || 'Guest'
    const socketUserId = localUserId || `u_${Math.floor(Math.random()*10000)}`

    connectSocket({ 
      sessionId: 'class-1', 
      userId: socketUserId, 
      name: socketName
    });

    socket.on('highfive', (highfiveEvent) => {
      // Add new high-five to activity feed (limit to 20 recent activities)
      const activityWithTimestamp = {
        ...highfiveEvent,
        timestamp: new Date().toLocaleTimeString(),
        type: 'highfive'
      };
      setActivityFeed(prevActivities => [activityWithTimestamp, ...prevActivities].slice(0, 20));
    })
    
    // Clean up event listeners when component unmounts
    return ()=>{
      socket.off('highfive')
    }
  }, [])

  // Timer effect
  useEffect(() => {
    let interval = null;
    
    if (timerActive) {
      interval = setInterval(() => {
        setElapsedTime(prevTime => {
          // Reset timer after 60 minutes (3600 seconds)
          if (prevTime >= 3599) {
            return 0;
          }
          return prevTime + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    
    return () => clearInterval(interval);
  }, [timerActive]);

  // Format time for display (MM:SS)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid md:grid-cols-3 gap-6 bg-black text-white">
      {/* Main content area (video, dashboard, high-five button) */}
      <div className="md:col-span-2 space-y-4">
        <VideoPlayer />
        <Dashboard />
        <HighFiveButton />
        
        {/* Timer display */}
        <div className="ss-card">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Session Timer</span>
            <div className="text-xl font-mono font-bold text-white">
              {formatTime(elapsedTime)}
            </div>
          </div>
          <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-white h-2 rounded-full" 
              style={{ width: `${(elapsedTime / 3600) * 100}%` }}
            ></div>
          </div>
          <div className="mt-2 text-xs text-gray-500 text-right">
            Resets after 60:00
          </div>
        </div>
      </div>
      
      {/* Sidebar (leaderboard and activity feed) */}
      <div className="space-y-4">
        {/* Video container below activity feed */}
        <div className="ss-card">
          <h3 className="text-lg font-medium text-white mb-2">Video Preview</h3>
          <div className="relative bg-black rounded overflow-hidden mt-2">
            <video 
              src={videoPreview} 
              controls 
              autoPlay 
              loop
              muted
              className="w-full h-32 object-cover"
            />
          </div>
          <div className="mt-3 flex justify-between items-center">
            <span className="text-green-400 text-sm">Camera is on</span>
            <button className="text-sm text-blue-500 hover:text-blue-400">Settings</button>
          </div>
        </div>
        
        {/* Activity feed showing recent high-fives */}
        <section className="p-4 border rounded bg-gray-900 border-gray-700">
          <h3 className="text-lg font-medium text-white">Activity Feed</h3>
          <ul className="mt-3 space-y-2">
            {activityFeed.map((activity, index) => (
              <li key={index} className="text-sm text-gray-300 flex items-start">
                <span className="text-yellow-400 mr-1">•</span>
                {activity.type === 'login' ? (
                  <span>{activity.name} joined the class</span>
                ) : (
                  <span>{activity.name || activity.from} high-fived {activity.to || 'everyone'}</span>
                )}
                <span className="text-gray-500 text-xs ml-2">{activity.timestamp}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}