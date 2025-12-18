import React from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * User Dashboard Component
 * 
 * This is the main dashboard for regular users (participants).
 * It provides access to class schedules, active classes, and history.
 */
export default function User() {
  // Get username from localStorage
  const username = localStorage.getItem('username')
  
  // Hook for navigation
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header with welcome message */}
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome, {username}!</h1>
          <p className="ss-muted">Participant Dashboard</p>
        </div>
      </div>

      {/* Main content area */}
      <div className="px-6 py-6">
        {/* Available Classes Card */}
        <div className="ss-card mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">Available Classes</h2>
          <p className="ss-muted">Browse and join live fitness classes.</p>
          <button 
            onClick={() => navigate('/schedule')} 
            className="mt-4 bg-white text-black font-semibold py-2 px-4 rounded hover:bg-gray-200"
          >
            View Schedule
          </button>
        </div>

        {/* Join Active Class Card */}
        <div className="ss-card">
          <h2 className="text-xl font-semibold text-white mb-4">Join Active Class</h2>
          <p className="ss-muted">Connect with your class in real-time.</p>
          <button 
            onClick={() => navigate('/class')} 
            className="mt-4 bg-white text-black font-semibold py-2 px-4 rounded hover:bg-gray-200"
          >
            Go to Active Class
          </button>
        </div>
      </div>
    </div>
  )
}