#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Timetable Scheduler Backend...\n');

// Check if MongoDB is running
const checkMongoDB = () => {
  return new Promise((resolve) => {
    const mongod = spawn('mongod', ['--version'], { stdio: 'pipe' });
    mongod.on('close', (code) => {
      resolve(code === 0);
    });
    mongod.on('error', () => {
      resolve(false);
    });
  });
};

// Check if Node.js dependencies are installed
const checkDependencies = () => {
  try {
    require('./package.json');
    require('express');
    require('mongoose');
    return true;
  } catch (error) {
    return false;
  }
};

// Main startup function
const startServer = async () => {
  try {
    // Check dependencies
    if (!checkDependencies()) {
      console.log('❌ Dependencies not found. Installing...');
      const install = spawn('npm', ['install'], { stdio: 'inherit' });
      
      install.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Dependencies installed successfully');
          startServerProcess();
        } else {
          console.log('❌ Failed to install dependencies');
          process.exit(1);
        }
      });
      return;
    }

    // Check MongoDB
    const mongoRunning = await checkMongoDB();
    if (!mongoRunning) {
      console.log('⚠️  MongoDB not found. Please install and start MongoDB:');
      console.log('   - Download from: https://www.mongodb.com/try/download/community');
      console.log('   - Or use: brew install mongodb-community (macOS)');
      console.log('   - Or use: sudo apt-get install mongodb (Ubuntu)');
      console.log('\n   After installing, start MongoDB with: mongod');
      console.log('\n   Continuing anyway... (server may not work without MongoDB)');
    } else {
      console.log('✅ MongoDB found');
    }

    startServerProcess();
  } catch (error) {
    console.error('❌ Startup error:', error.message);
    process.exit(1);
  }
};

const startServerProcess = () => {
  console.log('✅ Starting server...');
  
  const server = spawn('node', ['server.js'], { 
    stdio: 'inherit',
    cwd: __dirname
  });

  server.on('close', (code) => {
    console.log(`\n🛑 Server stopped with code ${code}`);
  });

  server.on('error', (error) => {
    console.error('❌ Server error:', error);
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.kill('SIGINT');
    process.exit(0);
  });
};

// Start the server
startServer();
