const mongoose = require('mongoose');
const Class = require('./models/Class');
const User = require('./models/User');
require('dotenv').config();

async function testPopulate() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sweatstream';
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    // Fetch classes with populated instructor info
    const classes = await Class.find().populate('instructorId', 'username firstName lastName');
    console.log('Classes:', JSON.stringify(classes, null, 2));
    
    // Check a specific class
    if (classes.length > 0) {
      console.log('First class instructorId:', classes[0].instructorId);
      console.log('Instructor properties:', Object.keys(classes[0].instructorId || {}));
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testPopulate();