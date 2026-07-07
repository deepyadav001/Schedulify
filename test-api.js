#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:3000/api';

// Test data
const testCredentials = {
  admin: { email: 'admin@university.edu', password: 'admin123' },
  faculty: { email: 'sharma@university.edu', password: 'faculty123' },
  student: { email: 'student@university.edu', password: 'student123' }
};

let authToken = '';

// Helper function to make HTTP requests
function makeRequest(method, endpoint, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: `/api${endpoint}`,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (error) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test functions
async function testHealthCheck() {
  console.log('🏥 Testing health check...');
  try {
    const response = await makeRequest('GET', '/health');
    if (response.status === 200 && response.data.status === 'success') {
      console.log('✅ Health check passed');
      return true;
    } else {
      console.log('❌ Health check failed:', response.data);
      return false;
    }
  } catch (error) {
    console.log('❌ Health check error:', error.message);
    return false;
  }
}

async function testLogin(credentials) {
  console.log(`🔐 Testing login for ${credentials.email}...`);
  try {
    const response = await makeRequest('POST', '/auth/login', credentials);
    if (response.status === 200 && response.data.status === 'success') {
      authToken = response.data.data.token;
      console.log('✅ Login successful');
      console.log(`   User: ${response.data.data.user.name} (${response.data.data.user.role})`);
      return true;
    } else {
      console.log('❌ Login failed:', response.data);
      return false;
    }
  } catch (error) {
    console.log('❌ Login error:', error.message);
    return false;
  }
}

async function testProtectedEndpoint(endpoint, method = 'GET', data = null) {
  console.log(`🔒 Testing ${method} ${endpoint}...`);
  try {
    const response = await makeRequest(method, endpoint, data, authToken);
    if (response.status === 200) {
      console.log('✅ Protected endpoint accessible');
      return true;
    } else {
      console.log('❌ Protected endpoint failed:', response.data);
      return false;
    }
  } catch (error) {
    console.log('❌ Protected endpoint error:', error.message);
    return false;
  }
}

async function testUnauthorizedAccess() {
  console.log('🚫 Testing unauthorized access...');
  try {
    const response = await makeRequest('GET', '/classrooms');
    if (response.status === 401) {
      console.log('✅ Unauthorized access properly blocked');
      return true;
    } else {
      console.log('❌ Unauthorized access not blocked:', response.data);
      return false;
    }
  } catch (error) {
    console.log('❌ Unauthorized access test error:', error.message);
    return false;
  }
}

async function testCRUDOperations() {
  console.log('📝 Testing CRUD operations...');
  
  // Test GET classrooms
  await testProtectedEndpoint('/classrooms');
  
  // Test GET batches
  await testProtectedEndpoint('/batches');
  
  // Test GET subjects
  await testProtectedEndpoint('/subjects');
  
  // Test GET faculties
  await testProtectedEndpoint('/faculties');
  
  // Test GET leaves
  await testProtectedEndpoint('/leaves');
  
  // Test GET timetables
  await testProtectedEndpoint('/timetables');
  
  // Test GET fixed-slots
  await testProtectedEndpoint('/fixed-slots');
  
  // Test GET reports
  await testProtectedEndpoint('/reports');
  
  console.log('✅ CRUD operations test completed');
}

async function testReports() {
  console.log('📊 Testing reports...');
  
  try {
    const response = await makeRequest('POST', '/reports/generate', {
      reportType: 'faculty-workload',
      parameters: {},
      format: 'json'
    }, authToken);
    
    if (response.status === 200) {
      console.log('✅ Reports generation working');
      return true;
    } else {
      console.log('❌ Reports generation failed:', response.data);
      return false;
    }
  } catch (error) {
    console.log('❌ Reports test error:', error.message);
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('🚀 Starting API Tests...\n');
  
  let passed = 0;
  let total = 0;
  
  // Test 1: Health Check
  total++;
  if (await testHealthCheck()) passed++;
  console.log('');
  
  // Test 2: Unauthorized Access
  total++;
  if (await testUnauthorizedAccess()) passed++;
  console.log('');
  
  // Test 3: Admin Login
  total++;
  if (await testLogin(testCredentials.admin)) passed++;
  console.log('');
  
  // Test 4: Protected Endpoints
  total++;
  if (await testCRUDOperations()) passed++;
  console.log('');
  
  // Test 5: Reports
  total++;
  if (await testReports()) passed++;
  console.log('');
  
  // Test 6: Faculty Login
  total++;
  if (await testLogin(testCredentials.faculty)) passed++;
  console.log('');
  
  // Test 7: Student Login
  total++;
  if (await testLogin(testCredentials.student)) passed++;
  console.log('');
  
  // Summary
  console.log('📋 Test Summary:');
  console.log(`   Passed: ${passed}/${total}`);
  console.log(`   Success Rate: ${Math.round((passed / total) * 100)}%`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! API is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the output above.');
  }
}

// Run tests
runTests().catch(console.error);
