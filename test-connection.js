#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

// Test MongoDB Atlas connection
const testConnection = async () => {
  console.log('🔍 Testing MongoDB Atlas connection...\n');
  
  // Check if MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI not found in config.env');
    console.log('Please set MONGODB_URI in your config.env file');
    process.exit(1);
  }
  
  // Check if it's an Atlas connection string
  const isAtlas = process.env.MONGODB_URI.includes('mongodb+srv://');
  console.log(`🌐 Connection type: ${isAtlas ? 'MongoDB Atlas (Cloud)' : 'Local MongoDB'}`);
  console.log(`🔗 Connection string: ${process.env.MONGODB_URI.replace(/\/\/.*@/, '//***:***@')}\n`);
  
  try {
    console.log('⏳ Connecting to MongoDB...');
    
    const startTime = Date.now();
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
    });
    
    const connectionTime = Date.now() - startTime;
    
    console.log('✅ Connection successful!');
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);
    console.log(`⏱️  Connection time: ${connectionTime}ms`);
    
    // Test basic operations
    console.log('\n🧪 Testing basic operations...');
    
    // Test ping
    const pingResult = await mongoose.connection.db.admin().ping();
    console.log(`🏓 Ping result: ${JSON.stringify(pingResult)}`);
    
    // Test collection access
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📁 Collections found: ${collections.length}`);
    
    if (collections.length > 0) {
      console.log('   Collections:');
      collections.forEach(col => {
        console.log(`   - ${col.name}`);
      });
    }
    
    // Test write operation
    const testCollection = mongoose.connection.db.collection('connection_test');
    const testDoc = { 
      test: true, 
      timestamp: new Date(),
      message: 'Connection test successful'
    };
    
    await testCollection.insertOne(testDoc);
    console.log('✅ Write test successful');
    
    // Clean up test document
    await testCollection.deleteOne({ test: true });
    console.log('🧹 Cleanup completed');
    
    console.log('\n🎉 All tests passed! Your MongoDB Atlas connection is working correctly.');
    
  } catch (error) {
    console.error('\n❌ Connection failed!');
    console.error('Error details:', error.message);
    
    if (error.name === 'MongoServerError') {
      console.log('\n🔧 Common MongoDB Atlas issues:');
      console.log('1. Check your username and password');
      console.log('2. Verify the cluster is running');
      console.log('3. Check IP whitelist in MongoDB Atlas');
      console.log('4. Ensure the database user has proper permissions');
    } else if (error.name === 'MongoNetworkError') {
      console.log('\n🔧 Network issues:');
      console.log('1. Check your internet connection');
      console.log('2. Verify the connection string is correct');
      console.log('3. Check if your firewall blocks MongoDB ports');
      console.log('4. Try connecting from a different network');
    } else if (error.name === 'MongoParseError') {
      console.log('\n🔧 Connection string issues:');
      console.log('1. Check the format of your MONGODB_URI');
      console.log('2. Ensure special characters in password are URL-encoded');
      console.log('3. Verify the cluster name is correct');
    }
    
    console.log('\n📖 For detailed setup instructions, see MONGODB_ATLAS_SETUP.md');
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
  }
};

// Run the test
testConnection();
