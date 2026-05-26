const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/deskflow';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const ticketRoutes = require('./routes/tickets');
app.use('/tickets', ticketRoutes);

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'DeskFlow API is running successfully' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Database Connection & Server Start
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000
})
  .then(() => {
    console.log('Connected to MongoDB successfully.');
    app.listen(PORT, () => {
      console.log(`DeskFlow server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.warn('MongoDB connection error. Falling back to IN-MEMORY database mode.');
    console.warn('Error details:', error.message);
    
    // Configure in-memory DB fallback
    global.useMemoryDb = true;
    global.ticketsMemoryDb = [];
    global.MockTicket = require('./models/MockTicket');

    app.listen(PORT, () => {
      console.log(`DeskFlow server running on port ${PORT} (IN-MEMORY fallback mode)`);
    });
  });
