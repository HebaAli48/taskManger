# Database Seeding Scripts

These scripts help you quickly set up your database with initial data.

## Available Scripts

### 1. Seed Admin User Only

Creates only the admin user from environment variables.

```bash
npm run seed:admin
```

**What it does:**
- Creates admin user with credentials from `.env` file
- Skips if admin already exists (or updates role to admin)
- Minimal setup - no sample data

**Environment Variables Used:**
```env
ADMIN_NAME=Admin User
ADMIN_EMAIL=admin@taskmanager.com
ADMIN_PASSWORD=Admin@123456
```

### 2. Seed Complete Database

Creates admin, manager, users, and sample tasks.

```bash
npm run seed:all
```

**What it does:**
- Creates admin user (from `.env`)
- Creates manager user: `manager@taskmanager.com`
- Creates 2 regular users: `user1@taskmanager.com`, `user2@taskmanager.com`
- Creates 5 sample tasks with various states
- Perfect for development and testing

## Setup Instructions

### Step 1: Configure Environment Variables

Edit your `.env` file in the backend directory:

```env
# Required for both scripts
MONGODB_URI=mongodb://localhost:27017/taskmanager

# Admin credentials (customize these!)
ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=YourSecurePassword123!
```

### Step 2: Ensure MongoDB is Running

```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB if not running
mongod
```

### Step 3: Run the Seed Script

**For production (admin only):**
```bash
cd backend
npm run seed:admin
```

**For development (with sample data):**
```bash
cd backend
npm run seed:all
```

## Created Users

When using `seed:all`, these users are created:

### Admin User
- **Email**: From `ADMIN_EMAIL` in `.env`
- **Password**: From `ADMIN_PASSWORD` in `.env`
- **Role**: admin
- **Permissions**: Full system access

### Manager User
- **Email**: manager@taskmanager.com
- **Password**: Manager@123456
- **Role**: manager
- **Permissions**: Create tasks, add users

### Regular Users

**User 1 (John Doe)**
- **Email**: user1@taskmanager.com
- **Password**: User@123456
- **Role**: user

**User 2 (Jane Smith)**
- **Email**: user2@taskmanager.com
- **Password**: User@123456
- **Role**: user

## Sample Tasks Created

When using `seed:all`, 5 sample tasks are created:

1. **Setup Development Environment** (Checklist, High Priority)
   - Assigned to: User 1
   - Status: Pending
   - 4 checklist items

2. **Review Project Documentation** (Simple Task, Medium Priority)
   - Assigned to: User 2
   - Status: Pending

3. **Prepare Weekly Report** (Checklist, Urgent)
   - Assigned to: User 1
   - Status: In Progress
   - 4 checklist items

4. **Code Review** (Simple Task, High Priority)
   - Assigned to: User 2
   - Status: Pending

5. **Update User Interface** (Checklist, Medium Priority)
   - Assigned to: User 1
   - Status: In Progress
   - 4 checklist items (1 completed)

## Important Security Notes

⚠️ **NEVER use default passwords in production!**

After seeding:
1. Login with each account
2. Change all passwords immediately
3. Update `.env` with secure passwords
4. Never commit `.env` to version control

## Troubleshooting

### Error: "MongoDB connection failed"

**Solution:**
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`
- Verify MongoDB is accessible

### Error: "Admin user already exists"

**Solution:**
- This is normal! The script skips creation if admin exists
- To recreate, delete the user from MongoDB first:
  ```javascript
  // In MongoDB shell
  use taskmanager
  db.users.deleteOne({ email: "admin@taskmanager.com" })
  ```

### Error: "Cannot find module"

**Solution:**
- Run `npm install` in the backend directory
- Ensure you're in the correct directory

## Manual Database Reset

If you want to start fresh:

```bash
# Connect to MongoDB shell
mongosh

# Switch to taskmanager database
use taskmanager

# Drop all collections
db.users.drop()
db.tasks.drop()
db.notifications.drop()
db.auditlogs.drop()

# Exit MongoDB shell
exit

# Run seed script again
npm run seed:all
```

## Script Output

### Successful Seeding Output

```
🌱 Starting database seeding...

1️⃣  Creating Admin user...
   ✅ Admin created: admin@taskmanager.com

2️⃣  Creating Manager user...
   ✅ Manager created: manager@taskmanager.com

3️⃣  Creating Regular users...
   ✅ User 1 created: user1@taskmanager.com
   ✅ User 2 created: user2@taskmanager.com

4️⃣  Creating sample tasks...
   ✅ Created 5 sample tasks

══════════════════════════════════════════════════
📊 Database Seeding Summary
══════════════════════════════════════════════════

👥 Users Created:
   ─────────────────────────────────────────────
   Admin:    admin@taskmanager.com
   Password: Admin@123456
   ─────────────────────────────────────────────
   Manager:  manager@taskmanager.com
   Password: Manager@123456
   ─────────────────────────────────────────────
   User 1:   user1@taskmanager.com
   Password: User@123456
   ─────────────────────────────────────────────
   User 2:   user2@taskmanager.com
   Password: User@123456
   ─────────────────────────────────────────────

📋 Total Tasks: 5

🔐 Important: Change all default passwords after first login!

✨ Database seeding completed successfully!
```

## Use Cases

### Development Setup

Perfect for getting started quickly:
```bash
npm run seed:all
```
Creates everything you need for testing and development.

### Production Deployment

Only create admin, then use the app to create other users:
```bash
npm run seed:admin
```

### Testing Environment

Populate with sample data for testing:
```bash
# Reset database
mongosh taskmanager --eval "db.dropDatabase()"

# Seed fresh data
npm run seed:all
```

### Continuous Integration (CI)

Add to your CI pipeline:
```yaml
# Example .github/workflows/test.yml
- name: Seed Test Database
  run: |
    cd backend
    npm run seed:all
```

## Customization

### Adding More Sample Data

Edit `backend/scripts/seedDatabase.js`:

```javascript
// Add more users
const user3 = await User.create({
  name: 'Alice Johnson',
  email: 'user3@taskmanager.com',
  password: 'User@123456',
  role: 'user',
  isActive: true,
  createdBy: manager._id
});

// Add more tasks
const moreTasks = [
  {
    title: 'Your Custom Task',
    description: 'Custom task description',
    type: 'text',
    assignedTo: user3._id,
    createdBy: manager._id,
    status: 'pending',
    priority: 'medium',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  }
];

await Task.insertMany(moreTasks);
```

### Changing Default Credentials

Edit `.env` file:
```env
ADMIN_NAME=Super Admin
ADMIN_EMAIL=superadmin@mycompany.com
ADMIN_PASSWORD=MyVerySecurePassword!2024
```

## Integration with Docker

If using Docker, add to your `docker-compose.yml`:

```yaml
services:
  backend:
    # ... other config
    command: sh -c "npm run seed:admin && npm start"
```

Or create a separate service:

```yaml
services:
  seed:
    build: ./backend
    command: npm run seed:all
    depends_on:
      - mongo
    environment:
      - MONGODB_URI=mongodb://mongo:27017/taskmanager
```

## Best Practices

1. **Always use environment variables** for credentials
2. **Change default passwords** immediately after seeding
3. **Use `seed:admin` for production**, `seed:all` for development
4. **Document custom seeds** if you modify the scripts
5. **Test seeding scripts** in staging before production
6. **Version control** your seed scripts (but not `.env`)
7. **Backup production databases** before any seeding

## Next Steps

After seeding:

1. Start the backend server:
   ```bash
   npm run dev
   ```

2. Start the frontend:
   ```bash
   cd ../frontend
   npm run dev
   ```

3. Login with admin credentials:
   - Navigate to http://localhost:5173
   - Use admin credentials from your `.env`

4. Change passwords:
   - Update all user passwords
   - Update `.env` with new admin password
   - Restart server

Happy seeding! 🌱
