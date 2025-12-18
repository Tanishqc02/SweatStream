import React, { useEffect, useState } from 'react'

// Base URL for API requests (keep in sync with Login/Signup/Schedule)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

/**
 * History Component
 *
 * Shows a simple history of past classes based on the schedule:
 * any class whose start time is in the past is treated as "completed".
 */
export default function History(){
  const [pastClasses, setPastClasses] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const loadHistory = async () => {
      setIsLoading(true)
      setErrorMessage('')
      try {
        const response = await fetch(`${API_BASE_URL}/api/classes/schedule`)
        if (!response.ok) {
          throw new Error('Failed to load history')
        }
        const scheduleData = await response.json()

        const now = Date.now()
        const completed = scheduleData.filter((cls) => {
          const start = new Date(cls.startsAt).getTime()
          const durationMinutes = Number(cls.durationMinutes || 0)
          const end = start + durationMinutes * 60 * 1000
          // If we don't have duration, treat as past if start < now
          return (durationMinutes ? end : start) < now
        })

        // Sort newest first
        completed.sort(
          (a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()
        )

        setPastClasses(completed)
      } catch (err) {
        console.error('Error loading history:', err)
        setErrorMessage('Failed to load history. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }

    loadHistory()
  }, [])

  return (
    <div className="bg-black text-white">
      <h2 className="text-2xl font-semibold mb-4">Performance History</h2>

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-500/80 text-white rounded">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="ss-card">
          <p className="ss-muted">Loading your history...</p>
        </div>
      ) : pastClasses.length === 0 ? (
        <div className="ss-card">
          <p className="ss-muted">
            You don&apos;t have any completed classes yet. Join a class and check back here
            afterwards to see it in your history.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pastClasses.map((cls) => (
            <div key={cls.id} className="ss-card flex items-center justify-between">
              <div>
                <div className="font-semibold text-white">{cls.title}</div>
                <div className="text-sm ss-muted">
                  Instructor: {cls.instructor || 'Unknown'}
                </div>
              </div>
              <div className="text-right text-sm text-gray-300">
                <div>{new Date(cls.startsAt).toLocaleString()}</div>
                {cls.durationMinutes && (
                  <div>{cls.durationMinutes} min</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}