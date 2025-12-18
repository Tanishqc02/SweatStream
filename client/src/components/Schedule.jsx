import React, { useEffect, useState } from 'react'

// Base URL for API requests (keep in sync with Login/Signup)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

/**
 * Schedule Component
 * 
 * Displays a list of fitness classes and allows trainers to create new classes.
 * Users can view class schedules and join upcoming classes.
 */
export default function Schedule(){
  // State for storing class data
  const [classList, setClassList] = useState([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newClassData, setNewClassData] = useState({
    title: '',
    startsAt: '',
    durationMinutes: 60
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const userRole = localStorage.getItem('role')

  /**
   * Load class schedule when component mounts
   */
  useEffect(()=>{
    fetchClassSchedule()
  },[])

  /**
   * Fetch class schedule from the server
   */
  const fetchClassSchedule = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/classes/schedule`)
      
      if (!response.ok) {
        throw new Error('Failed to load class schedule')
      }
      
      const scheduleData = await response.json()
      setClassList(scheduleData)
    } catch (error) {
      console.error('Error fetching schedule:', error)
      setErrorMessage('Failed to load schedule. Please try again.')
    }
  }

  /**
   * Handle form submission for creating a new class
   */
  const handleCreateClass = async (event) => {
    event.preventDefault()
    setIsLoading(true)
    setErrorMessage('')
    
    try {
      // Get trainer ID from localStorage
      const trainerId = localStorage.getItem('userId')
      
      // Send request to create new class
      const response = await fetch(`${API_BASE_URL}/api/classes/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newClassData,
          instructorId: trainerId,
          startsAt: new Date(newClassData.startsAt).toISOString(),
          durationMinutes: parseInt(newClassData.durationMinutes)
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to create class')
      }
      
      const createdClass = await response.json()
      
      // Add new class to the list
      setClassList([...classList, createdClass])
      
      // Reset form
      setNewClassData({
        title: '',
        startsAt: '',
        durationMinutes: 60
      })
      setShowCreateForm(false)
    } catch (error) {
      console.error('Error creating class:', error)
      setErrorMessage('Failed to create class. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-black text-white">
      {/* Header with title and (trainer-only) create button */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-white">Class Schedule</h2>
        {userRole === 'trainer' && (
          <button 
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200"
          >
            {showCreateForm ? 'Cancel' : 'Create New Class'}
          </button>
        )}
      </div>

      {/* Display error message if there is one */}
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-500/80 text-white rounded">
          {errorMessage}
        </div>
      )}

      {/* Create Class Form - only trainers can see this */}
      {userRole === 'trainer' && showCreateForm && (
        <div className="ss-card mb-6">
          <h3 className="text-xl font-semibold text-white mb-4">Create New Class</h3>
          <form onSubmit={handleCreateClass} className="space-y-4">
            {/* Class Title Input */}
            <div>
              <label className="block ss-muted mb-2">Class Title</label>
              <input
                type="text"
                value={newClassData.title}
                onChange={(e) => setNewClassData({...newClassData, title: e.target.value})}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
                placeholder="e.g., Morning HIIT Workout"
                required
              />
            </div>
            
            {/* Start Time and Duration Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block ss-muted mb-2">Start Time</label>
                <input
                  type="datetime-local"
                  value={newClassData.startsAt}
                  onChange={(e) => setNewClassData({...newClassData, startsAt: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:border-white focus:outline-none"
                  required
                />
              </div>
              
              <div>
                <label className="block ss-muted mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  min="15"
                  max="180"
                  value={newClassData.durationMinutes}
                  onChange={(e) => setNewClassData({...newClassData, durationMinutes: parseInt(e.target.value)})}
                  className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:border-white focus:outline-none"
                  required
                />
              </div>
            </div>
            
            {/* Form Action Buttons */}
            <div className="flex justify-end space-x-3">
              <button 
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200 disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create Class'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Class List */}
      <div className="grid md:grid-cols-2 gap-4">
        {classList.map(classItem => (
          <div key={classItem.id} className="ss-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-white">{classItem.title}</div>
                <div className="ss-muted text-sm">Instructor: {classItem.instructor}</div>
              </div>
              <div className="text-sm text-white/80">
                Starts: {new Date(classItem.startsAt).toLocaleString()}
              </div>
            </div>
            {userRole === 'trainer' && (
              <div className="mt-3 flex space-x-2">
                <button className="text-xs px-3 py-1 bg-white/20 text-white rounded hover:bg-white/30">
                  Edit
                </button>
                <button className="text-xs px-3 py-1 bg-red-500/20 text-red-300 rounded hover:bg-red-500/30">
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}