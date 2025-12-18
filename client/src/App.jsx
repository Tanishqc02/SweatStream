import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'

// Import all page components
import ClassSession from './components/ClassSession'
import Schedule from './components/Schedule'
import History from './components/History'
import Login from './components/Login'
import Signup from './components/Signup'
import User from './components/User'
import Trainer from './components/Trainer'
import LandingPage from './components/LandingPage'

/**
 * Main Application Component
 * 
 * This is the root component that handles routing and authentication state.
 * It determines which pages to show based on whether the user is logged in
 * and what their role is (user or trainer).
 */
export default function App(){
  // State for tracking authentication status
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState(null)

  /**
   * Check if user is already logged in when app loads
   * This runs once when the component mounts
   */
  useEffect(() => {
    // Check for existing authentication token and role in localStorage
    const authToken = localStorage.getItem('token')
    const storedUserRole = localStorage.getItem('role')
    
    // If both exist, set user as logged in
    if (authToken && storedUserRole) {
      setIsLoggedIn(true)
      setUserRole(storedUserRole)
    }
  }, [])

  /**
   * Handle successful login
   * This function is passed to the Login component
   */
  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true)
    setUserRole(userData.role)
  }

  /**
   * Handle user logout
   * Clears all authentication data from localStorage
   */
  const handleLogout = () => {
    // Remove all authentication data
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('username')
    localStorage.removeItem('role')
    
    // Reset authentication state
    setIsLoggedIn(false)
    setUserRole(null)
  }

  /**
   * Render routes for unauthenticated users
   * Shows landing pages and authentication forms
   */
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-black">
        <Routes>
          {/* Main landing page for regular users */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Authentication pages */}
          <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/signup" element={<Signup onSignupSuccess={handleLoginSuccess} />} />
          
          {/* Redirect any unknown routes to main landing page */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    )
  }

  /**
   * Render routes for authenticated users
   * Shows dashboard and feature pages based on user role
   */
  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Navigation header for authenticated users */}
      <header className="bg-black px-6 py-4 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-4">
          <Link to={userRole === 'trainer' ? '/trainer' : '/user'} className="text-2xl font-extrabold text-white hover:text-gray-300 transition-colors">
            SweatStream
          </Link>
          {/* Navigation links (hidden on mobile) */}
          <nav className="hidden md:flex gap-6">
            <Link to="/schedule" className="text-gray-300 hover:text-white">Schedule</Link>
            <Link to="/class" className="text-gray-300 hover:text-white">Active Class</Link>
            <Link to="/history" className="text-gray-300 hover:text-white">History</Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          <Link to={userRole === 'trainer' ? '/trainer' : '/user'} className="px-4 py-2 bg-white text-black rounded-md hover:bg-gray-200 transition-colors">
            Home
          </Link>
          <button 
            onClick={handleLogout} 
            className="px-4 py-2 bg-red-500/80 text-white rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main content area */}
      <main className="px-6 pb-12 flex-1">
        <Routes>
          {/* User dashboard */}
          <Route path="/user" element={<User />} />
          
          {/* Trainer dashboard */}
          <Route path="/trainer" element={<Trainer />} />
          
          {/* Shared feature pages */}
          <Route path="/schedule" element={<Schedule/>} />
          <Route path="/class" element={<ClassSession/>} />
          <Route path="/history" element={<History/>} />
          
          {/* Redirect any unknown routes to appropriate dashboard */}
          <Route path="*" element={<Navigate to={userRole === 'trainer' ? '/trainer' : '/user'} />} />
        </Routes>
      </main>

      {/* Footer for authenticated views */}
      <footer className="bg-black border-t border-gray-800 py-4 text-center text-xs text-gray-500">
        <span>SweatStream &middot; Move together, get stronger together.</span>
      </footer>
    </div>
  )
}