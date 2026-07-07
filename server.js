const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: './config.env' });

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:5500'
  ],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// MongoDB connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/timetable_scheduler', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB successfully');
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('1. Check your MONGODB_URI in config.env');
    console.log('2. Verify MongoDB Atlas cluster is running');
    console.log('3. Check IP whitelist in MongoDB Atlas');
    console.log('4. Verify database user credentials');
    console.log('5. Ensure network connectivity');
    process.exit(1);
  }
};

// Connect to database
connectDB();

// Routes (mount only if route files exist)
const fs = require('fs');
function mountIfExists(url, path) {
  try {
    if (fs.existsSync(require('path').join(__dirname, path + '.js'))) {
      app.use(url, require(path));
      console.log(`✅ Mounted route ${url}`);
    } else {
      console.log(`ℹ️  Skipping ${url} (missing ${path}.js)`);
    }
  } catch (e) {
    console.warn(`⚠️  Failed to mount ${url}:`, e.message);
  }
}

mountIfExists('/api/auth', './routes/auth');
mountIfExists('/api/users', './routes/users');
mountIfExists('/api/classrooms', './routes/classrooms');
mountIfExists('/api/batches', './routes/batches');
mountIfExists('/api/subjects', './routes/subjects');
mountIfExists('/api/faculties', './routes/faculties');
mountIfExists('/api/leaves', './routes/leaves');
mountIfExists('/api/timetables', './routes/timetables');
mountIfExists('/api/fixed-slots', './routes/fixedSlots');
mountIfExists('/api/reports', './routes/reports');
mountIfExists('/api/ai', './routes/ai-timetable');
mountIfExists('/api/chatbot', './routes/chatbot');

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Timetable Scheduler API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5500'}`);
});

module.exports = app;
