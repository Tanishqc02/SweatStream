import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// Base URL for API requests (can be overridden with VITE_API_BASE_URL)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

/**
 * Signup Component
 * 
 * Allows new users to create an account.
 * Users can choose to sign up as a regular user (participant) or trainer.
 * On successful signup, stores authentication data and redirects to appropriate dashboard.
 */
export default function Signup({ onSignupSuccess }) {
  // Form state
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [role, setRole] = useState('user') // Default to 'user', can be 'trainer'
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  // Navigation hook
  const navigate = useNavigate()

  /**
   * Handle signup form submission
   */
  const handleSignup = async (event) => {
    // Prevent default form submission
    event.preventDefault()
    
    // Clear any previous error messages
    setErrorMessage('')
    
    // Show loading state
    setIsLoading(true)
    
    try {
      // Send signup request to server
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, firstName, lastName, role })
      })
      
      // Parse response data
      const data = await response.json()
      
      // Handle unsuccessful signup
      if (!response.ok) {
        setErrorMessage(data.error || 'Signup failed')
        setIsLoading(false)
        return
      }
      
      // Store authentication data in localStorage for future use
      localStorage.setItem('token', data.token)
      localStorage.setItem('userId', data.userId)
      localStorage.setItem('username', data.username)
      localStorage.setItem('role', data.role)
      
      // Notify parent component of successful signup
      onSignupSuccess(data)
      
      // Redirect to appropriate dashboard based on user role
      navigate(data.role === 'trainer' ? '/trainer' : '/user')
    } catch (error) {
      // Handle network or other unexpected errors
      setErrorMessage(error.message || 'An error occurred during signup')
    } finally {
      // Hide loading state
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="ss-card max-w-md w-full">
        <h2 className="text-2xl font-bold text-white mb-6">Join SweatStream</h2>
        
        {/* Display error message if there is one */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-500/80 text-white rounded">
            {errorMessage}
          </div>
        )}
        
        {/* Signup form */}
        <form onSubmit={handleSignup} className="space-y-4">
          {/* Role selection */}
          <div>
            <label className="block ss-muted mb-2">I am a:</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:border-white focus:outline-none"
            >
              <option value="user">User (Participant)</option>
              <option value="trainer">Trainer (Instructor)</option>
            </select>
          </div>
          
          {/* Username input */}
          <div>
            <label className="block ss-muted mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
              placeholder="choose username"
              required
            />
          </div>
          
          {/* Email input */}
          <div>
            <label className="block ss-muted mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
              placeholder="your email"
              required
            />
          </div>
          
          {/* First and Last Name inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block ss-muted mb-2">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
                placeholder="First"
              />
            </div>
            <div>
              <label className="block ss-muted mb-2">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
                placeholder="Last"
              />
            </div>
          </div>
          
          {/* Password input */}
          <div>
            <label className="block ss-muted mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-400 focus:border-white focus:outline-none"
              placeholder="choose password"
              required
            />
          </div>
          
          {/* Submit button */}
          <button 
            type="submit" 
            disabled={isLoading} 
            className="w-full bg-white text-black font-semibold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 disabled:opacity-50 hover:bg-gray-200"
          >
            {isLoading ? 'Signing up...' : 'Sign Up'}
          </button>
        </form>
        
        {/* Login link */}
        <p className="mt-4 text-center ss-muted">
          Already have an account? <a href="/login" className="text-white hover:text-gray-300 hover:underline">Login</a>
        </p>
      </div>
    </div>
  )
}