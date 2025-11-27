# Database Seeding Guide

Quick reference for seeding your Task Manager database.

## Overview

The seeding scripts automatically create users and sample data from environment variables, making setup fast and consistent across environments.

## Quick Commands

```bash
# Create admin only (Production)
npm run seed:admin

# Create admin + sample data (Development)
npm run seed:all

# Test what's in the database
npm run seed:test
```

## Configuration

Edit `backend/.env`:

```env
# Admin credentials (customize these!)
ADMIN_NAME=Your Name
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=SecurePassword123!
```

## What Gets Created

### `seed:admin` - Minimal Setup

Creates:

- ✅ 1 Admin user (from `.env`)

Perfect for:

- Production deployments
- Minimal setup
- When you want to create other users via the app

### `seed:all` - Complete Setup

Creates:

- ✅ 1 Admin user (from `.env`)
- ✅ 1 Manager: `manager@taskmanager.com` / `Manager@123456`
- ✅ 2 Users: `user1@taskmanager.com`, `user2@taskmanager.com` / `User@123456`

Perfect for:

- Development
- Testing
- Demos
- Quick start

### `seed:test` - Verify Database

Displays:

- User counts by role
- Task counts by status
- Admin users list
- Sample tasks
- Recommendations

Perfect for:

- Checking if seeding worked
- Verifying database state
- Troubleshooting

## Example Workflow

### First Time Setup

```bash
# 1. Configure environment
cd backend
cp .env.example .env
nano .env  # Edit admin credentials

# 2. Start MongoDB
mongod

# 3. Seed database
npm run seed:all

# 4. Verify seeding
npm run seed:test

# 5. Start server
npm run dev
```

### Production Deployment

```bash
# 1. Configure environment with secure credentials
export ADMIN_EMAIL=admin@production.com
export ADMIN_PASSWORD=VerySecurePassword!2024

# 2. Seed admin only
npm run seed:admin

# 3. Start server
npm start
```

### Reset and Reseed

```bash
# 1. Connect to MongoDB
mongosh

# 2. Drop database
use taskmanager
db.dropDatabase()
exit

# 3. Reseed
npm run seed:all
```

## Sample Data Details

When you run `seed:all`, you get these users:

| Role    | Email                   | Password       |
| ------- | ----------------------- | -------------- |
| Admin   | From `.env`             | From `.env`    |
| Manager | manager@taskmanager.com | Manager@123456 |
| User    | user1@taskmanager.com   | User@123456    |
| User    | user2@taskmanager.com   | User@123456    |

And these sample tasks:

1. **Setup Development Environment** (Checklist, High Priority, Pending)

   - Assigned to: User 1
   - 4 checklist items

2. **Review Project Documentation** (Simple, Medium Priority, Pending)

   - Assigned to: User 2

3. **Prepare Weekly Report** (Checklist, Urgent, In Progress)

   - Assigned to: User 1
   - 4 checklist items

4. **Code Review** (Simple, High Priority, Pending)

   - Assigned to: User 2

5. **Update User Interface** (Checklist, Medium Priority, In Progress)
   - Assigned to: User 1
   - 4 items (1 completed)

## Security Notes

⚠️ **Important:**

- Change all default passwords immediately after first login
- Never use default passwords in production
- Use strong passwords in `.env` file
- Never commit `.env` to version control
- Rotate admin password regularly

## Troubleshooting

### "Admin already exists"

This is normal! The script won't overwrite existing users.

**To recreate admin:**

```bash
mongosh taskmanager
db.users.deleteOne({ email: "admin@taskmanager.com" })
exit
npm run seed:admin
```

### "MongoDB connection failed"

**Solutions:**

1. Check if MongoDB is running: `mongod`
2. Verify `MONGODB_URI` in `.env`
3. Test connection: `mongosh mongodb://localhost:27017/taskmanager`

### "Cannot find module"

**Solution:**

```bash
cd backend
npm install
```

### No output or hangs

**Solutions:**

1. Check if MongoDB is running
2. Check network/firewall for MongoDB Atlas
3. Verify `.env` file exists and has correct format
4. Check logs for specific errors

## Advanced Usage

### Custom Seed Script

Create your own seed script:

```javascript
// backend/scripts/customSeed.js
import dotenv from "dotenv";
import { connectDatabase } from "../src/config/database.js";
import User from "../src/models/User.js";

dotenv.config();

const customSeed = async () => {
  await connectDatabase();

  // Your custom seeding logic
  await User.create({
    name: "Custom User",
    email: "custom@example.com",
    password: "password",
    role: "manager",
  });

  console.log("Custom seed complete!");
  process.exit(0);
};

customSeed();
```

Add to `package.json`:

```json
"seed:custom": "node scripts/customSeed.js"
```

### Environment-Specific Seeding

```bash
# Development
NODE_ENV=development npm run seed:all

# Staging
NODE_ENV=staging npm run seed:admin

# Production
NODE_ENV=production npm run seed:admin
```

### Automated Seeding in CI/CD

```yaml
# .github/workflows/deploy.yml
- name: Seed Database
  run: |
    cd backend
    npm run seed:admin
  env:
    ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
    ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
    MONGODB_URI: ${{ secrets.MONGODB_URI }}
```

### Docker Integration

```dockerfile
# Dockerfile
FROM node:22
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Seed on container start
CMD npm run seed:admin && npm start
```

Or use a separate init container:

```yaml
# docker-compose.yml
services:
  seed:
    build: ./backend
    command: npm run seed:all
    depends_on:
      - mongo
    environment:
      - MONGODB_URI=mongodb://mongo:27017/taskmanager
```

## Testing Seed Scripts

After seeding, verify everything works:

```bash
# 1. Check database
npm run seed:test

# 2. Start server
npm run dev

# 3. Test login (in another terminal)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@taskmanager.com","password":"Admin@123456"}'

# 4. Access frontend
# Open http://localhost:5173 and login
```

## Best Practices

1. **Always customize admin credentials** in `.env`
2. **Use `seed:admin` for production**, `seed:all` for development
3. **Test seeding** before deployment
4. **Document custom seeds** if you create them
5. **Version control** seed scripts (not `.env`)
6. **Backup production** before any seeding
7. **Use environment variables** for all credentials
8. **Change passwords** immediately after seeding

## Related Documentation

- [Backend Scripts README](backend/scripts/README.md) - Detailed script documentation
- [README.md](README.md) - Main project documentation
- [QUICKSTART.md](QUICKSTART.md) - Quick setup guide

## Summary

```bash
# Quick reference card
npm run seed:admin  # Create admin only
npm run seed:all    # Create admin + sample data
npm run seed:test   # Check database state
```

**Remember:** Always change default passwords after seeding!
