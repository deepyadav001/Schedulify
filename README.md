# College Timetable Scheduler

A comprehensive web application for managing college timetables with a modern frontend and robust backend API.

## Features

### Frontend
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Dark/Light Mode**: Toggle between themes
- **Role-based Access**: Different interfaces for students, faculty, and admins
- **Interactive Sidebar**: Hamburger menu with management sections
- **Real-time Updates**: Live data updates and form submissions
- **Modern UI/UX**: Clean, intuitive interface with smooth animations

### Backend API
- **RESTful API**: Well-structured endpoints for all operations
- **MongoDB Integration**: Scalable NoSQL database
- **JWT Authentication**: Secure token-based authentication
- **Role-based Authorization**: Different access levels for different users
- **Data Validation**: Comprehensive input validation and error handling
- **Rate Limiting**: Protection against abuse
- **CORS Support**: Cross-origin resource sharing configured

### Management Features
- **Classroom Management**: Add, edit, delete, and view classroom availability
- **Batch Management**: Manage student batches with capacity tracking
- **Subject Management**: Handle subjects with prerequisites and assessments
- **Faculty Management**: Complete faculty directory with contact information
- **Leave Management**: Apply, approve, and track leave applications
- **Timetable Management**: Create and manage class schedules
- **Fixed Slots**: Manage recurring time slots for faculty
- **Reports**: Generate and export various reports

## Technology Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Chart.js for data visualization
- Responsive CSS Grid and Flexbox
- Local Storage for client-side data persistence

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- Express Validator for input validation
- Helmet for security
- CORS for cross-origin requests
- Rate limiting for API protection

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account (recommended) or local MongoDB (v4.4 or higher)
- Git

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd timetable-scheduler
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp config.env.example config.env
   ```
   Edit `config.env` with your configuration:
   
   **For MongoDB Atlas (Recommended):**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/timetable_scheduler?retryWrites=true&w=majority
   PORT=3000
   JWT_SECRET=your_super_secret_jwt_key_here
   FRONTEND_URL=http://localhost:5500
   ```
   
   **For Local MongoDB:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/timetable_scheduler
   PORT=3000
   JWT_SECRET=your_super_secret_jwt_key_here
   FRONTEND_URL=http://localhost:5500
   ```

4. **Set up MongoDB Atlas (Recommended)**
   - Follow the detailed guide in `MONGODB_ATLAS_SETUP.md`
   - Or use local MongoDB:
     ```bash
     # On Windows
     net start MongoDB
     
     # On macOS/Linux
     sudo systemctl start mongod
     ```

5. **Test the connection**
   ```bash
   npm run test-connection
   ```

6. **Run the backend server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

### Frontend Setup

1. **Start a local server**
   ```bash
   # Using Python
   python -m http.server 5500

   # Using Node.js
   npx http-server -p 5500

   # Using Live Server (VS Code extension)
   # Right-click on index.html and select "Open with Live Server"
   ```

2. **Access the application**
   - Open your browser and go to `http://localhost:5500`
   - The backend API should be running on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### Classrooms
- `GET /api/classrooms` - Get all classrooms (with filtering)
- `GET /api/classrooms/:id` - Get single classroom
- `POST /api/classrooms` - Create classroom
- `PUT /api/classrooms/:id` - Update classroom
- `DELETE /api/classrooms/:id` - Delete classroom
- `GET /api/classrooms/available/:day/:startTime/:endTime` - Get available classrooms

### Batches
- `GET /api/batches` - Get all batches
- `GET /api/batches/:id` - Get single batch
- `POST /api/batches` - Create batch
- `PUT /api/batches/:id` - Update batch
- `DELETE /api/batches/:id` - Delete batch
- `GET /api/batches/:id/students` - Get batch students
- `POST /api/batches/:id/students` - Add student to batch

### Subjects
- `GET /api/subjects` - Get all subjects
- `GET /api/subjects/:id` - Get single subject
- `POST /api/subjects` - Create subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

### Faculty
- `GET /api/faculties` - Get all faculty
- `GET /api/faculties/:id` - Get single faculty
- `POST /api/faculties` - Create faculty
- `PUT /api/faculties/:id` - Update faculty
- `DELETE /api/faculties/:id` - Delete faculty

### Leaves
- `GET /api/leaves` - Get all leaves
- `GET /api/leaves/:id` - Get single leave
- `POST /api/leaves` - Create leave
- `PUT /api/leaves/:id` - Update leave
- `DELETE /api/leaves/:id` - Delete leave
- `POST /api/leaves/:id/approve` - Approve leave
- `POST /api/leaves/:id/reject` - Reject leave

### Timetables
- `GET /api/timetables` - Get all timetables
- `GET /api/timetables/:id` - Get single timetable
- `POST /api/timetables` - Create timetable
- `PUT /api/timetables/:id` - Update timetable
- `DELETE /api/timetables/:id` - Delete timetable
- `POST /api/timetables/:id/approve` - Approve timetable
- `POST /api/timetables/:id/reject` - Reject timetable

### Fixed Slots
- `GET /api/fixed-slots` - Get all fixed slots
- `GET /api/fixed-slots/:id` - Get single fixed slot
- `POST /api/fixed-slots` - Create fixed slot
- `PUT /api/fixed-slots/:id` - Update fixed slot
- `DELETE /api/fixed-slots/:id` - Delete fixed slot

### Reports
- `GET /api/reports` - Get reports
- `POST /api/reports/generate` - Generate report
- `GET /api/reports/:id/export` - Export report

## Usage

### Demo Login Credentials
The application includes demo credentials for testing:

**Student Login:**
- Email: `student`
- Password: `123`

**Faculty Login:**
- Email: `faculty`
- Password: `456`

### Creating Real Users
You can register new users through the API or by directly inserting into the MongoDB database.

## Database Schema

### Users Collection
- `name`: User's full name
- `email`: Unique email address
- `password`: Hashed password
- `role`: admin, faculty, or student
- `studentId`: Student ID (for students)
- `facultyId`: Faculty ID (for faculty)
- `department`: Department name
- `batch`: Reference to batch (for students)
- `isActive`: Account status

### Classrooms Collection
- `name`: Classroom name (e.g., "CR101")
- `capacity`: Maximum capacity
- `type`: lecture, lab, seminar, conference, auditorium
- `floor`: Floor number
- `building`: Building name
- `equipment`: Array of equipment
- `isAvailable`: Availability status

### Batches Collection
- `name`: Batch name (e.g., "Batch A")
- `year`: Academic year
- `department`: Department name
- `studentCount`: Current number of students
- `maxCapacity`: Maximum capacity
- `academicYear`: Start and end dates
- `classRepresentative`: Class representative details

## Development

### Project Structure
```
timetable-scheduler/
├── models/                 # MongoDB schemas
├── routes/                 # API routes
├── middleware/             # Custom middleware
├── js/                     # Frontend JavaScript
├── index.html              # Main faculty dashboard
├── student.html            # Student dashboard
├── login.html              # Login page
├── server.js               # Backend server
├── package.json            # Dependencies
└── README.md               # This file
```

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet security headers
- Role-based access control

## Performance Features

- Database indexing for fast queries
- Pagination for large datasets
- Efficient data structures
- Optimized API responses
- Client-side caching

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.
