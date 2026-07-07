const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './config.env' });

// Import models
const User = require('./models/User');
const Classroom = require('./models/Classroom');
const Batch = require('./models/Batch');
const Subject = require('./models/Subject');
const Faculty = require('./models/Faculty');
const Leave = require('./models/Leave');
const Timetable = require('./models/Timetable');
const FixedSlot = require('./models/FixedSlot');

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@university.edu',
    password: 'admin123',
    role: 'admin',
    department: 'Administration'
  },
  {
    name: 'Dr. John Sharma',
    email: 'sharma@university.edu',
    password: 'faculty123',
    role: 'faculty',
    facultyId: 'FAC001',
    department: 'Computer Science'
  },
  {
    name: 'Prof. Sarah Gupta',
    email: 'gupta@university.edu',
    password: 'faculty123',
    role: 'faculty',
    facultyId: 'FAC002',
    department: 'Computer Science'
  },
  {
    name: 'Student User',
    email: 'student@university.edu',
    password: 'student123',
    role: 'student',
    studentId: 'STU001',
    department: 'Computer Science'
  }
];

const sampleClassrooms = [
  {
    name: 'CR101',
    capacity: 50,
    type: 'lecture',
    floor: 1,
    building: 'Main Building',
    equipment: ['Projector', 'Whiteboard', 'Air Conditioning'],
    description: 'Large lecture hall with modern facilities'
  },
  {
    name: 'CR102',
    capacity: 30,
    type: 'lab',
    floor: 1,
    building: 'Main Building',
    equipment: ['Computers', 'Projector', 'Lab Equipment'],
    description: 'Computer laboratory with 30 workstations'
  },
  {
    name: 'CR103',
    capacity: 25,
    type: 'seminar',
    floor: 2,
    building: 'Main Building',
    equipment: ['Projector', 'Whiteboard', 'Conference Table'],
    description: 'Small seminar room for group discussions'
  }
];

const sampleBatches = [
  {
    name: 'Batch A',
    year: 2024,
    department: 'Computer Science',
    maxCapacity: 50,
    academicYear: {
      start: new Date('2024-08-01'),
      end: new Date('2025-05-31')
    },
    classRepresentative: {
      name: 'John Doe',
      studentId: 'STU001',
      contact: 'john.doe@university.edu'
    },
    description: 'First year Computer Science batch'
  },
  {
    name: 'Batch B',
    year: 2024,
    department: 'Computer Science',
    maxCapacity: 45,
    academicYear: {
      start: new Date('2024-08-01'),
      end: new Date('2025-05-31')
    },
    classRepresentative: {
      name: 'Jane Smith',
      studentId: 'STU002',
      contact: 'jane.smith@university.edu'
    },
    description: 'Second year Computer Science batch'
  }
];

const sampleSubjects = [
  {
    name: 'Data Structures and Algorithms',
    code: 'CS201',
    department: 'Computer Science',
    credits: 4,
    semester: 3,
    description: 'Introduction to fundamental data structures and algorithmic problem solving',
    learningOutcomes: [
      'Understand basic data structures',
      'Implement sorting and searching algorithms',
      'Analyze algorithm complexity'
    ],
    assessmentCriteria: {
      assignments: 30,
      midterm: 30,
      final: 40
    }
  },
  {
    name: 'Database Management Systems',
    code: 'CS202',
    department: 'Computer Science',
    credits: 3,
    semester: 4,
    description: 'Fundamentals of database design and management',
    learningOutcomes: [
      'Design relational databases',
      'Write SQL queries',
      'Understand database normalization'
    ],
    assessmentCriteria: {
      assignments: 25,
      midterm: 35,
      final: 40
    }
  }
];

const sampleFaculties = [
  {
    name: 'Dr. John Sharma',
    email: 'sharma@university.edu',
    employeeId: 'FAC001',
    department: 'Computer Science',
    designation: 'professor',
    specialization: ['Data Structures', 'Algorithms', 'Machine Learning'],
    qualification: {
      degree: 'Ph.D.',
      field: 'Computer Science',
      university: 'MIT',
      year: 2010
    },
    contact: {
      phone: '15550123',
      address: '123 University Ave, City, State 12345'
    },
    officeHours: {
      start: '10:00',
      end: '12:00',
      days: ['monday', 'wednesday', 'friday']
    },
    joiningDate: new Date('2010-08-01'),
    experience: {
      years: 14,
      previousInstitutions: [
        {
          name: 'Tech Corp',
          position: 'Senior Software Engineer',
          duration: '2010-2015'
        }
      ]
    }
  },
  {
    name: 'Prof. Sarah Gupta',
    email: 'gupta@university.edu',
    employeeId: 'FAC002',
    department: 'Computer Science',
    designation: 'associate_professor',
    specialization: ['Database Systems', 'Software Engineering'],
    qualification: {
      degree: 'Ph.D.',
      field: 'Computer Science',
      university: 'Stanford',
      year: 2015
    },
    contact: {
      phone: '15550124',
      address: '456 University Ave, City, State 12345'
    },
    officeHours: {
      start: '14:00',
      end: '16:00',
      days: ['tuesday', 'thursday']
    },
    joiningDate: new Date('2015-08-01'),
    experience: {
      years: 9,
      previousInstitutions: []
    }
  }
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/timetable_scheduler');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Clear existing data
const clearData = async () => {
  try {
    await User.deleteMany({});
    await Classroom.deleteMany({});
    await Batch.deleteMany({});
    await Subject.deleteMany({});
    await Faculty.deleteMany({});
    await Leave.deleteMany({});
    await Timetable.deleteMany({});
    await FixedSlot.deleteMany({});
    console.log('✅ Cleared existing data');
  } catch (error) {
    console.error('❌ Error clearing data:', error);
  }
};

// Seed users
const seedUsers = async () => {
  try {
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
    }
    console.log('✅ Seeded users');
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
};

// Seed classrooms
const seedClassrooms = async () => {
  try {
    for (const classroomData of sampleClassrooms) {
      const classroom = new Classroom(classroomData);
      await classroom.save();
    }
    console.log('✅ Seeded classrooms');
  } catch (error) {
    console.error('❌ Error seeding classrooms:', error);
  }
};

// Seed batches
const seedBatches = async () => {
  try {
    for (const batchData of sampleBatches) {
      const batch = new Batch(batchData);
      await batch.save();
    }
    console.log('✅ Seeded batches');
  } catch (error) {
    console.error('❌ Error seeding batches:', error);
  }
};

// Seed faculties
const seedFaculties = async () => {
  try {
    for (const facultyData of sampleFaculties) {
      const faculty = new Faculty(facultyData);
      await faculty.save();
    }
    console.log('✅ Seeded faculties');
  } catch (error) {
    console.error('❌ Error seeding faculties:', error);
  }
};

// Seed subjects
const seedSubjects = async () => {
  try {
    // Get faculty IDs
    const faculties = await Faculty.find({});
    const facultyMap = {};
    faculties.forEach(faculty => {
      facultyMap[faculty.employeeId] = faculty._id;
    });

    for (const subjectData of sampleSubjects) {
      // Assign faculty to subjects
      const facultyId = facultyMap['FAC001']; // Assign to Dr. Sharma
      const subject = new Subject({
        ...subjectData,
        faculty: facultyId
      });
      await subject.save();
    }
    console.log('✅ Seeded subjects');
  } catch (error) {
    console.error('❌ Error seeding subjects:', error);
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');
    
    await connectDB();
    await clearData();
    await seedUsers();
    await seedClassrooms();
    await seedBatches();
    await seedFaculties();
    await seedSubjects();
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📋 Sample credentials:');
    console.log('   Admin: admin@university.edu / admin123');
    console.log('   Faculty: sharma@university.edu / faculty123');
    console.log('   Student: student@university.edu / student123');
    console.log('\n🚀 You can now start the server with: npm start');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

// Run seeding
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
