# MongoDB Atlas Setup Guide

This guide will help you set up MongoDB Atlas (cloud database) for the Timetable Scheduler application.

## Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Click "Try Free" or "Start Free"
3. Sign up with your email or use Google/GitHub login
4. Verify your email address

## Step 2: Create a New Cluster

1. **Choose a Cloud Provider and Region**
   - Select AWS, Google Cloud, or Azure
   - Choose a region closest to your users
   - For free tier, select a region that supports M0 (free) clusters

2. **Select Cluster Tier**
   - For development: Choose **M0 Sandbox** (Free)
   - For production: Choose M2+ (Paid tiers)
   - Free tier includes:
     - 512 MB storage
     - Shared RAM
     - No backup (can be enabled for $9/month)

3. **Configure Cluster**
   - Cluster Name: `timetable-scheduler-cluster` (or any name you prefer)
   - Click "Create Cluster"

## Step 3: Set Up Database Access

1. **Create Database User**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `timetable-admin` (or any username)
   - Password: Generate a strong password (save it securely!)
   - Database User Privileges: "Atlas admin" (for full access)
   - Click "Add User"

2. **Note Down Credentials**
   - Username: `timetable-admin`
   - Password: `[your-generated-password]`

## Step 4: Configure Network Access

1. **Add IP Address**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production: Add specific IP addresses
   - Click "Confirm"

## Step 5: Get Connection String

1. **Connect to Cluster**
   - Go to "Clusters" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Driver: Node.js
   - Version: 4.1 or later

2. **Copy Connection String**
   - You'll see a connection string like:
   ```
   mongodb+srv://timetable-admin:<password>@timetable-scheduler-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Update Application Configuration

1. **Update config.env**
   ```env
   MONGODB_URI=mongodb+srv://timetable-admin:<your-password>@timetable-scheduler-cluster.xxxxx.mongodb.net/timetable_scheduler?retryWrites=true&w=majority
   ```

2. **Replace Placeholders**
   - `<your-password>`: Your database user password
   - `timetable-scheduler-cluster.xxxxx`: Your actual cluster name
   - The connection string should end with `/timetable_scheduler?retryWrites=true&w=majority`

## Step 7: Test Connection

1. **Start the Application**
   ```bash
   npm start
   ```

2. **Check Console Output**
   - You should see: "✅ Connected to MongoDB successfully"
   - If you see connection errors, verify your connection string

3. **Seed the Database**
   ```bash
   npm run seed
   ```

## Step 8: Verify Data in Atlas

1. **View Collections**
   - Go to "Collections" in Atlas
   - You should see your database `timetable_scheduler`
   - Collections: users, classrooms, batches, subjects, faculties, leaves, timetables, fixedslots

2. **Check Sample Data**
   - Click on any collection to view the seeded data
   - Verify that users, classrooms, and other data are present

## Security Best Practices

### For Development
- Use IP whitelist with your current IP
- Use strong passwords
- Enable MongoDB Compass for data visualization

### For Production
- **Never use 0.0.0.0/0** in production
- Use specific IP addresses or VPC peering
- Enable database auditing
- Set up monitoring and alerts
- Use connection string with SSL
- Rotate passwords regularly
- Enable backup (if not using free tier)

## Troubleshooting

### Connection Issues

1. **"Authentication failed"**
   - Check username and password
   - Ensure user has proper permissions

2. **"Network timeout"**
   - Check IP whitelist
   - Verify network connectivity
   - Check if firewall blocks MongoDB ports

3. **"Invalid connection string"**
   - Verify the connection string format
   - Check for special characters in password
   - URL-encode special characters if needed

### Common Connection String Formats

```bash
# Basic format
mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# With additional options
mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority&authSource=admin&ssl=true

# For production with specific options
mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority&authSource=admin&ssl=true&maxPoolSize=10&minPoolSize=5
```

## Environment Variables for Different Environments

### Development
```env
MONGODB_URI=mongodb+srv://dev-user:password@dev-cluster.mongodb.net/timetable_scheduler_dev?retryWrites=true&w=majority
NODE_ENV=development
```

### Staging
```env
MONGODB_URI=mongodb+srv://staging-user:password@staging-cluster.mongodb.net/timetable_scheduler_staging?retryWrites=true&w=majority
NODE_ENV=staging
```

### Production
```env
MONGODB_URI=mongodb+srv://prod-user:password@prod-cluster.mongodb.net/timetable_scheduler_prod?retryWrites=true&w=majority
NODE_ENV=production
```

## Monitoring and Maintenance

1. **Atlas Dashboard**
   - Monitor cluster performance
   - Check storage usage
   - View connection metrics

2. **Database Monitoring**
   - Set up alerts for high CPU/memory usage
   - Monitor slow queries
   - Track connection counts

3. **Backup Strategy**
   - Enable continuous backup (paid feature)
   - Set up automated backups
   - Test restore procedures

## Cost Optimization

### Free Tier (M0)
- 512 MB storage
- Shared RAM
- No backup
- Good for development and small applications

### Paid Tiers
- M2: $9/month - 2 GB storage, 0.5 GB RAM
- M5: $25/month - 5 GB storage, 1 GB RAM
- M10: $57/month - 10 GB storage, 2 GB RAM

### Tips to Reduce Costs
- Use appropriate cluster size
- Enable auto-scaling
- Monitor storage usage
- Use connection pooling
- Optimize queries

## Next Steps

1. Set up MongoDB Atlas cluster
2. Update your `config.env` file
3. Test the connection
4. Seed the database
5. Deploy your application
6. Set up monitoring and alerts

For more information, visit the [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/).
