const express = require('express');
const router = express.Router();
const Class = require('../models/Class');
const User = require('../models/User');
const TrainerSession = require('../models/TrainerSession');

/**
 * GET /api/classes/schedule
 * 
 * Fetch all scheduled classes from the database.
 * If no classes exist, return mock data for demonstration.
 */
router.get('/schedule', async (req, res) => {
  try {
    // Fetch all classes from MongoDB and populate instructor information
    // This will replace the instructorId (ObjectId) with actual user data
    const classesFromDatabase = await Class.find().populate('instructorId', 'username firstName lastName');
    
    // If no classes exist in database, return mock data for demonstration
    if (classesFromDatabase.length === 0) {
      const mockClasses = [
        { 
          id: 'class-1', 
          title: 'Morning HIIT', 
          instructor: 'Alex', 
          startsAt: new Date(Date.now() + 3600 * 1000) // 1 hour from now
        },
        { 
          id: 'class-2', 
          title: 'Evening Yoga', 
          instructor: 'Sam', 
          startsAt: new Date(Date.now() + 5 * 3600 * 1000) // 5 hours from now
        },
      ];
      return res.json(mockClasses);
    }
    
    // Format the classes data for the frontend
    const formattedClasses = classesFromDatabase.map(singleClass => {
      // Determine instructor name - try firstName+lastName first, then username, fallback to 'Unknown'
      let instructorName = 'Unknown';
      if (singleClass.instructorId) {
        if (singleClass.instructorId.firstName && singleClass.instructorId.lastName) {
          // Use first and last name if both are available
          instructorName = `${singleClass.instructorId.firstName} ${singleClass.instructorId.lastName}`;
        } else if (singleClass.instructorId.username) {
          // Fallback to username if names aren't available
          instructorName = singleClass.instructorId.username;
        }
      }
      
      // Return formatted class object
      return {
        id: singleClass._id,
        title: singleClass.title,
        instructor: instructorName,
        startsAt: singleClass.startsAt,
        durationMinutes: singleClass.durationMinutes
      };
    });
    
    // Send the formatted classes to the client
    res.json(formattedClasses);
  } catch (error) {
    // Log error for debugging and send user-friendly message
    console.error('Error fetching classes from database:', error);
    res.status(500).json({ error: 'Failed to fetch classes. Please try again later.' });
  }
});

/**
 * POST /api/classes/schedule
 * 
 * Create a new class and save it to the database.
 */
router.post('/schedule', async (req, res) => {
  try {
    // Extract class data from request body
    const { title, instructorId, startsAt, durationMinutes } = req.body;
    
    // Validate that all required fields are provided
    if (!title || !instructorId || !startsAt || !durationMinutes) {
      return res.status(400).json({ 
        error: 'Missing required fields: title, instructorId, startsAt, and durationMinutes are all required' 
      });
    }
    
    // Create a new class document
    const newClassDocument = new Class({
      title: title,
      instructorId: instructorId, // This should be a valid User ObjectId
      startsAt: new Date(startsAt), // Convert string to Date object
      durationMinutes: parseInt(durationMinutes) // Ensure it's a number
    });
    
    // Save the new class to the database
    const savedClassDocument = await newClassDocument.save();
    
    // Populate the instructor information so we can get their name
    await savedClassDocument.populate('instructorId', 'username firstName lastName');
    
    // Determine instructor name for response
    let instructorName = 'Unknown';
    if (savedClassDocument.instructorId) {
      if (savedClassDocument.instructorId.firstName && savedClassDocument.instructorId.lastName) {
        instructorName = `${savedClassDocument.instructorId.firstName} ${savedClassDocument.instructorId.lastName}`;
      } else if (savedClassDocument.instructorId.username) {
        instructorName = savedClassDocument.instructorId.username;
      }
    }
    
    // Send success response with the newly created class
    res.status(201).json({
      id: savedClassDocument._id,
      title: savedClassDocument.title,
      instructor: instructorName,
      startsAt: savedClassDocument.startsAt,
      durationMinutes: savedClassDocument.durationMinutes
    });
  } catch (error) {
    // Log error for debugging and send user-friendly message
    console.error('Error creating class:', error);
    res.status(500).json({ error: 'Failed to create class. Please try again later.' });
  }
});

/**
 * GET /api/classes/:classId/history
 * 
 * Fetch historical data for a specific class (stub implementation).
 */
router.get('/:classId/history', (req, res) => {
  // Extract classId from URL parameters
  const { classId } = req.params;
  
  // Return empty history for now (stub implementation)
  res.json({ classId, history: [] });
});

/**
 * POST /api/classes/trainer-sessions
 *
 * Record that a trainer has joined a particular session.
 * Expects: { trainerId, sessionId, classId? }
 */
router.post('/trainer-sessions', async (req, res) => {
  try {
    const { trainerId, sessionId, classId } = req.body || {};

    if (!trainerId || !sessionId) {
      return res
        .status(400)
        .json({ error: 'trainerId and sessionId are required' });
    }

    // Verify that the trainer exists and has role 'trainer'
    const trainer = await User.findById(trainerId);
    if (!trainer || trainer.role !== 'trainer') {
      return res.status(400).json({ error: 'Invalid trainerId' });
    }

    const trainerSession = new TrainerSession({
      trainerId,
      sessionId,
      classId: classId || undefined,
    });

    const saved = await trainerSession.save();
    return res.status(201).json(saved);
  } catch (error) {
    console.error('Error creating trainer session:', error);
    return res
      .status(500)
      .json({ error: 'Failed to record trainer session. Please try again.' });
  }
});

/**
 * PATCH /api/classes/trainer-sessions/:id/logout
 *
 * Mark a trainer session as ended.
 */
router.patch('/trainer-sessions/:id/logout', async (req, res) => {
  try {
    const { id } = req.params;

    const session = await TrainerSession.findById(id);
    if (!session) {
      return res.status(404).json({ error: 'Trainer session not found' });
    }

    session.loggedOutAt = new Date();
    session.isActive = false;

    const updated = await session.save();
    return res.json(updated);
  } catch (error) {
    console.error('Error ending trainer session:', error);
    return res
      .status(500)
      .json({ error: 'Failed to end trainer session. Please try again.' });
  }
});

/**
 * GET /api/classes/trainer-sessions/by-session/:sessionId
 *
 * Fetch all trainer session records for a given sessionId.
 */
router.get('/trainer-sessions/by-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const sessions = await TrainerSession.find({ sessionId }).populate(
      'trainerId',
      'username firstName lastName'
    );

    return res.json(sessions);
  } catch (error) {
    console.error('Error fetching trainer sessions by sessionId:', error);
    return res
      .status(500)
      .json({ error: 'Failed to fetch trainer sessions. Please try again.' });
  }
});

// Export the router so it can be used in the main application
module.exports = router;