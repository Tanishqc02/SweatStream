const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Secret key for JWT token signing - should be changed in production
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_in_production';

/**
 * POST /api/auth/signup
 * 
 * Register a new user account.
 * Requires username, email, and password. Optionally accepts role, firstName, and lastName.
 */
router.post('/signup', async (req, res) => {
  try {
    // Extract user data from request body
    const { username, email, password, role, firstName, lastName } = req.body || {};
    
    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    
    // Validate role (must be either 'user' or 'trainer')
    if (!['user', 'trainer'].includes(role)) {
      return res.status(400).json({ error: 'Role must be either "user" or "trainer"' });
    }
    
    // Check if a user with the same username or email already exists
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(409).json({ error: 'A user with this username or email already exists' });
    }
    
    // Hash the password for security
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create a new user document
    const newUser = new User({ 
      username, 
      email, 
      passwordHash: hashedPassword, 
      role, 
      firstName, 
      lastName 
    });
    
    // Save the new user to the database
    await newUser.save();
    
    // Create a JWT token for the new user
    const token = jwt.sign(
      { userId: newUser._id, username, role }, 
      JWT_SECRET, 
      { expiresIn: '7d' } // Token expires in 7 days
    );
    
    // Send success response with token and user information
    return res.status(201).json({ 
      token, 
      userId: newUser._id, 
      username, 
      role 
    });
  } catch (err) {
    // Log error for debugging and send user-friendly message
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'An error occurred during signup. Please try again.' });
  }
});

/**
 * POST /api/auth/login
 * 
 * Authenticate a user and provide an access token.
 * Requires username and password.
 */
router.post('/login', async (req, res) => {
  try {
    // Extract credentials from request body
    const { username, password } = req.body || {};
    
    // Validate that both username and password are provided
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    // Find the user by username
    const user = await User.findOne({ username });
    if (!user) {
      // Don't reveal whether the username exists for security
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    // Compare the provided password with the stored hash
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    // Create a JWT token for the authenticated user
    const token = jwt.sign(
      { userId: user._id, username, role: user.role }, 
      JWT_SECRET, 
      { expiresIn: '7d' } // Token expires in 7 days
    );
    
    // Send success response with token and user information
    return res.json({ 
      token, 
      userId: user._id, 
      username, 
      role: user.role 
    });
  } catch (err) {
    // Log error for debugging and send user-friendly message
    console.error('Login error:', err);
    return res.status(500).json({ error: 'An error occurred during login. Please try again.' });
  }
});

/**
 * GET /api/auth/me
 * 
 * Verify a user's token and return their information.
 * Used for checking if a user is still logged in.
 */
router.get('/me', async (req, res) => {
  try {
    // Extract token from Authorization header
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No authentication token provided' });
    }
    
    // Verify the token
    const decodedToken = jwt.verify(token, JWT_SECRET);
    
    // Find the user by ID from the token
    const user = await User.findById(decodedToken.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Send user information
    return res.json({ 
      userId: user._id, 
      username: user.username, 
      role: user.role 
    });
  } catch (err) {
    // Token is invalid or expired
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
});

/**
 * GET /api/auth/users
 *
 * Fetch a list of users (lightweight fields only).
 * NOTE: This is an open endpoint for demo purposes. Lock down in production.
 */
router.get('/users', async (_req, res) => {
  try {
    const users = await User.find({}, 'username role firstName lastName').limit(50).lean();
    return res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Export the router so it can be used in the main application
module.exports = router;