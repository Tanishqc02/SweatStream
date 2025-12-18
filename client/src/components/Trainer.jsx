import React from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Trainer Dashboard Component
 * 
 * This is the main dashboard for trainers.
 * It provides access to class management, active classes, and performance insights.
 */
export default function Trainer() {
  // Get trainer's username from localStorage
  const username = localStorage.getItem('username')
  
  // Hook for navigation
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header with welcome message */}
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome, Coach {username}!</h1>
          <p className="ss-muted">Trainer Dashboard</p>
        </div>
      </div>

      {/* Dashboard cards grid */}
      <div className="px-6 py-6 grid md:grid-cols-2 gap-6">
        {/* Manage Classes Card */}
        <div className="ss-card">
          <h2 className="text-xl font-semibold text-white mb-4">Manage Classes</h2>
          <p className="ss-muted">Create and schedule your fitness classes.</p>
          <button 
            onClick={() => navigate('/schedule')} 
            className="mt-4 bg-white text-black font-semibold py-2 px-4 rounded hover:bg-gray-200"
          >
            View Schedule
          </button>
        </div>

        {/* Active Class Card */}
        <div className="ss-card">
          <h2 className="text-xl font-semibold text-white mb-4">Active Class</h2>
          <p className="ss-muted">Monitor live class metrics and engage with participants.</p>
          <button 
            onClick={() => navigate('/class')} 
            className="mt-4 bg-white text-black font-semibold py-2 px-4 rounded hover:bg-gray-200"
          >
            Start/Join Class
          </button>
        </div>

        {/* Participant Insights Card */}
        <div className="ss-card">
          <h2 className="text-xl font-semibold text-white mb-4">Participant Insights</h2>
          <p className="ss-muted">View real-time stats and performance data.</p>
          <button className="mt-4 bg-gray-700 text-white font-semibold py-2 px-4 rounded opacity-50 cursor-not-allowed">
            Coming Soon
          </button>
        </div>

        {/* Performance History Card */}
        <div className="ss-card">
          <h2 className="text-xl font-semibold text-white mb-4">Performance History</h2>
          <p className="ss-muted">Review past class data and trends.</p>
          <button 
            onClick={() => navigate('/history')} 
            className="mt-4 bg-white text-black font-semibold py-2 px-4 rounded hover:bg-gray-200"
          >
            View History
          </button>
        </div>
      </div>
    </div>
  )
}