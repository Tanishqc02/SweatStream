const mongoose = require('mongoose');
const Class = require('./models/Class');
const User = require('./models/User');
require('dotenv').config();

async function debugPopulate() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sweatstream';
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    // First, let's check if the user exists
    const userId = '694147fbc71541ca4231775a';
    const user = await User.findById(userId);
    console.log('User found:', user ? 'Yes' : 'No');
    if (user) {
      console.log('User data:', {
        _id: user._id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName
      });
    }

    // Now let's check the class
    const classDoc = await Class.findById('69414cd1662f1bcc92c53ca1');
    console.log('Class found:', classDoc ? 'Yes' : 'No');
    if (classDoc) {
      console.log('Class instructorId:', classDoc.instructorId);
      console.log('Class instructorId type:', typeof classDoc.instructorId);
    }

    // Try to populate manually
    if (classDoc) {
      const populatedClass = await Class.findById('69414cd1662f1bcc92c53ca1').populate('instructorId');
      console.log('Populated class instructorId:', populatedClass.instructorId);
      if (populatedClass.instructorId) {
        console.log('Populated instructor data:', {
          _id: populatedClass.instructorId._id,
          username: populatedClass.instructorId.username,
          firstName: populatedClass.instructorId.firstName,
          lastName: populatedClass.instructorId.lastName
        });
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

debugPopulate();