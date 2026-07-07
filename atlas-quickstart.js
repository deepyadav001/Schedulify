#!/usr/bin/env node

const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 MongoDB Atlas Quick Setup for Timetable Scheduler\n');

const questions = [
  {
    key: 'username',
    question: 'Enter your MongoDB Atlas username: ',
    required: true
  },
  {
    key: 'password',
    question: 'Enter your MongoDB Atlas password: ',
    required: true,
    hidden: true
  },
  {
    key: 'clusterName',
    question: 'Enter your cluster name (e.g., timetable-scheduler-cluster): ',
    required: true
  },
  {
    key: 'databaseName',
    question: 'Enter database name (default: timetable_scheduler): ',
    required: false,
    default: 'timetable_scheduler'
  }
];

const answers = {};

function askQuestion(index) {
  if (index >= questions.length) {
    generateConfig();
    return;
  }

  const question = questions[index];
  const prompt = question.question;

  rl.question(prompt, (answer) => {
    if (question.required && !answer.trim()) {
      console.log('❌ This field is required. Please try again.\n');
      askQuestion(index);
      return;
    }

    answers[question.key] = answer.trim() || question.default || '';
    askQuestion(index + 1);
  });
}

function generateConfig() {
  const { username, password, clusterName, databaseName } = answers;
  
  // URL encode the password to handle special characters
  const encodedPassword = encodeURIComponent(password);
  
  const connectionString = `mongodb+srv://${username}:${encodedPassword}@${clusterName}.mongodb.net/${databaseName}?retryWrites=true&w=majority`;
  
  const configContent = `# Database Configuration
# MongoDB Atlas Connection String
MONGODB_URI=${connectionString}
DB_NAME=${databaseName}

# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5500

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

  try {
    fs.writeFileSync('config.env', configContent);
    console.log('\n✅ Configuration file created successfully!');
    console.log('📁 File: config.env');
    console.log('\n🔧 Next steps:');
    console.log('1. Test the connection: npm run test-connection');
    console.log('2. Seed the database: npm run seed');
    console.log('3. Start the server: npm start');
    console.log('\n📖 For detailed setup instructions, see MONGODB_ATLAS_SETUP.md');
  } catch (error) {
    console.error('❌ Error creating config file:', error.message);
  } finally {
    rl.close();
  }
}

// Handle hidden input for password
if (process.stdin.isTTY) {
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf8');
  
  let password = '';
  process.stdin.on('data', (key) => {
    if (key === '\r' || key === '\n') {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      answers.password = password;
      askQuestion(2);
    } else if (key === '\u0003') {
      process.exit();
    } else if (key === '\u007f') {
      if (password.length > 0) {
        password = password.slice(0, -1);
        process.stdout.write('\b \b');
      }
    } else {
      password += key;
      process.stdout.write('*');
    }
  });
}

console.log('📋 This script will help you configure MongoDB Atlas connection.\n');
console.log('💡 Make sure you have:');
console.log('   - Created a MongoDB Atlas cluster');
console.log('   - Set up a database user');
console.log('   - Whitelisted your IP address');
console.log('   - Obtained the connection string\n');

askQuestion(0);
