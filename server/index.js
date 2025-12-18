const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import route handlers
const authRoutes = require('./routes/auth');
const classRoutes = require('./routes/classes');

// Configuration
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || null;

// Create Express application
const app = express();

// Middleware setup
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse JSON bodies

// API routes
app.use('/api/auth', authRoutes); // Authentication routes (signup, login, verify)
app.use('/api/classes', classRoutes); // Class management routes (schedule, history)

// Serve static files for production build
const path = require('path');
const clientDist = path.join(__dirname, '..', 'client', 'dist');
const fs = require('fs');

// Check if client build exists and serve it
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  
  // Catch-all route to serve client index.html for SPA routing
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Create HTTP server and Socket.IO server
const server = http.createServer(app);
const io = new Server(server, { 
  cors: { 
    origin: '*' // Allow connections from any origin
  } 
});

// In-memory data store for real-time metrics
// Structure: { sessionId: { userId: { effort, lastUpdated, name } } }
const sessions = new Map();

/**
 * Build leaderboard for a session
 * @param {string} sessionId - The session identifier
 * @returns {Array} Sorted array of user entries for the leaderboard
 */
function buildLeaderboard(sessionId) {
  // Get session data or initialize empty object
  const session = sessions.get(sessionId) || {};
  
  // Convert session data to array format for sorting
  const entries = Object.keys(session).map((userId) => ({
    userId,
    name: session[userId].name || 'Anonymous',
    effort: session[userId].effort || 0,
    lastUpdated: session[userId].lastUpdated || 0,
  }));
  
  // Sort by effort level (highest first)
  entries.sort((a, b) => b.effort - a.effort);
  
  return entries;
}

// Handle WebSocket connections
io.on('connection', (socket) => {
  // Extract connection parameters from handshake
  // Expected query parameters: sessionId, userId, name
  const { 
    sessionId = 'default', 
    userId = `u_${socket.id}`, 
    name = 'Anonymous' 
  } = socket.handshake.query || {};
  
  // Join the session room
  socket.join(sessionId);
  
  // Ensure session exists in memory
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {});
  }
  
  // Get session reference
  const session = sessions.get(sessionId);
  
  // Initialize user entry if it doesn't exist
  session[userId] = session[userId] || { 
    effort: 0, 
    lastUpdated: Date.now(), 
    name 
  };
  
  // Broadcast updated leaderboard when user connects
  io.to(sessionId).emit('leaderboard', buildLeaderboard(sessionId));
  
  // Handle metric updates from clients
  socket.on('metric', (payload) => {
    // Extract data from payload with defaults
    const { 
      userId: u = userId, 
      effort = 0, 
      name: n 
    } = payload || {};
    
    // Get session reference or initialize
    const s = sessions.get(sessionId) || {};
    
    // Initialize or update user entry
    s[u] = s[u] || { effort: 0, lastUpdated: 0, name: n || name };
    s[u].effort = Number(effort) || 0;
    s[u].lastUpdated = Date.now();
    
    // Update name if provided
    if (n) s[u].name = n;
    
    // Broadcast updated leaderboard to all users in session
    io.to(sessionId).emit('leaderboard', buildLeaderboard(sessionId));
  });
  
  // Handle high-five interactions between users
  socket.on('highfive', (payload) => {
    // Extract data from payload with defaults
    const p = payload || {};
    
    // Broadcast high-five event to all users in session
    io.to(sessionId).emit('highfive', { 
      from: p.fromUserId || userId, 
      to: p.toUserId, 
      name: p.name || name, 
      ts: Date.now() 
    });
  });
  
  // Handle user disconnection
  socket.on('disconnect', () => {
    // Note: We keep user entries for history, but could remove them here if desired
    
    // Broadcast updated leaderboard
    io.to(sessionId).emit('leaderboard', buildLeaderboard(sessionId));
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Start server
server.listen(PORT, async () => {
  console.log(`SweatStream server listening on port ${PORT}`);
  
  // Connect to MongoDB if URI is provided
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI, { 
        useNewUrlParser: true, 
        useUnifiedTopology: true 
      });
      console.log('Connected to MongoDB database');
    } catch (err) {
      console.warn('MongoDB connection failed (continuing with in-memory storage only):', err.message);
    }
  } else {
    console.log('No MongoDB configured — using in-memory storage only');
  }
});