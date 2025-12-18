import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

// Base URL for API requests (can be overridden with VITE_API_BASE_URL)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

/**
 * Login Component
 * 
 * Allows users to authenticate with their username and password.
 * On successful login, stores authentication data and redirects to appropriate dashboard.
 */
export default function Login({ onLoginSuccess }) {
  // Form state
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  // Navigation hook
  const navigate = useNavigate()

  /**
   * Handle login form submission
   */
  const handleLogin = async (event) => {
    // Prevent default form submission
    event.preventDefault()
    
    // Clear any previous error messages
    setErrorMessage('')
    
    // Show loading state
    setIsLoading(true)
    
    try {
      // Send login request to server
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      
      // Check if response is ok before parsing
      let data;
      try {
        data = await response.json()
      } catch (parseError) {
        // If response is not JSON, it's likely a server error
        throw new Error(`Server error: ${response.status} ${response.statusText}`)
      }
      
      // Handle unsuccessful login
      if (!response.ok) {
        setErrorMessage(data.error || `Login failed: ${response.status}`)
        setIsLoading(false)
        return
      }
      
      // Store authentication data in localStorage for future use
      localStorage.setItem('token', data.token)
      localStorage.setItem('userId', data.userId)
      localStorage.setItem('username', data.username)
      localStorage.setItem('role', data.role)
      
      // Notify parent component of successful login
      onLoginSuccess(data)
      
      // Redirect to appropriate dashboard based on user role
      navigate(data.role === 'trainer' ? '/trainer' : '/user')
    } catch (error) {
      // Handle network or other unexpected errors
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setErrorMessage(`Cannot connect to server at ${API_BASE_URL}. Make sure the server is running on port 3000.`)
      } else {
        setErrorMessage(error.message || 'An error occurred during login')
      }
    } finally {
      // Hide loading state
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4 py-8">
      <div className="ss-card max-w-md w-full p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Login to SweatStream</h2>
        
        {/* Display error message if there is one */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-500/80 text-white rounded">
            {errorMessage}
          </div>
        )}
        
        {/* Login form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Username input */}
          <div>
            <label className="block ss-muted mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
              placeholder="your username"
              required
            />
          </div>
          
          {/* Password input */}
          <div>
            <label className="block ss-muted mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
              placeholder="your password"
              required
            />
          </div>
          
          {/* Submit button */}
          <button 
            type="submit" 
            disabled={isLoading} 
            className="w-full bg-white text-black font-semibold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 disabled:opacity-50 hover:bg-gray-200"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        {/* Sign up link */}
        <p className="mt-4 text-center ss-muted">
          No account? <Link to="/signup" className="text-white hover:text-gray-300 hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  )
}