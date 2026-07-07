# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account (recommended) or local MongoDB (v4.4 or higher)

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Environment
```bash
# Copy the environment file
cp config.env.example config.env

# Edit the configuration
# For MongoDB Atlas, update MONGODB_URI with your connection string
```

### 3. Set up MongoDB Atlas (Recommended)
```bash
# Follow the detailed guide
cat MONGODB_ATLAS_SETUP.md

# Or use local MongoDB
# On Windows: net start MongoDB
# On macOS/Linux: sudo systemctl start mongod
```

### 4. Test Connection
```bash
npm run test-connection
```

### 5. Seed the Database
```bash
npm run seed
```

### 6. Start the Backend Server
```bash
npm start
```

### 7. Start the Frontend
```bash
# In a new terminal, navigate to the project directory
# Start a local server (choose one):

# Option 1: Python
python -m http.server 5500

# Option 2: Node.js
npx http-server -p 5500

# Option 3: VS Code Live Server
# Right-click on index.html and select "Open with Live Server"
```

### 8. Access the Application
- Frontend: http://localhost:5500
- Backend API: http://localhost:3000

## Sample Login Credentials

After seeding the database, you can use these credentials:

**Admin:**
- Email: admin@university.edu
- Password: admin123

**Faculty:**
- Email: sharma@university.edu
- Password: faculty123

**Student:**
- Email: student@university.edu
- Password: student123

## Demo Mode

If the backend is not running, the application will fall back to demo mode with these credentials:

**Student Demo:**
- Email: student
- Password: 123

**Faculty Demo:**
- Email: faculty
- Password: 456

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running: `mongod --version`
- Check if the default port 27017 is available
- Update `MONGODB_URI` in `config.env` if using a different port

### Port Already in Use
- Backend (3000): Change `PORT` in `config.env`
- Frontend (5500): Use a different port for your HTTP server

### CORS Issues
- Make sure the frontend URL in `config.env` matches your frontend server
- Default: `FRONTEND_URL=http://localhost:5500`

## Development

### Backend Development
```bash
npm run dev  # Uses nodemon for auto-restart
```

### Database Reset
```bash
npm run seed  # Clears and reseeds the database
```

### API Testing
- Use Postman or curl to test API endpoints
- API documentation available at http://localhost:3000/api/health

## Production Deployment

1. Set `NODE_ENV=production` in your environment
2. Use a production MongoDB instance
3. Set strong JWT secrets
4. Configure proper CORS origins
5. Use a process manager like PM2
6. Set up reverse proxy (nginx)
7. Enable HTTPS

## Support

If you encounter any issues:
1. Check the console logs for error messages
2. Verify MongoDB is running
3. Check if all required ports are available
4. Ensure all dependencies are installed correctly
