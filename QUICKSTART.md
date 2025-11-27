# Quick Start Guide

Get the Task Manager app running in 5 minutes!

## Prerequisites Check

```bash
node --version  # Should be v22.x or higher
mongod --version  # MongoDB should be installed
```

## Step 1: Setup Environment Files

### Backend
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=change-this-to-something-secure
```

### Frontend
```bash
cd frontend
cp .env.example .env
```

The default values in `frontend/.env` should work as-is.

## Step 2: Start MongoDB

```bash
# Start MongoDB (if installed locally)
mongod

# OR use MongoDB Atlas and update MONGODB_URI in backend/.env
```

## Step 3: Seed Database

**Quick Setup (with sample data):**
```bash
cd backend
npm run seed:all
```

This creates admin, manager, and users with sample tasks.

**Or just create admin:**
```bash
npm run seed:admin
```

You'll see the credentials printed in the terminal.

## Step 4: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
Server is running on port 5000
MongoDB Connected: localhost
```

## Step 5: Start Frontend

Open a new terminal:

```bash
cd frontend
npm run dev
```

You should see:
```
  Local:   http://localhost:5173/
```

## Step 6: Access the Application

Open your browser and go to: **http://localhost:5173**

## Step 7: Login

**If you ran `seed:all`:**
- Use any of the created accounts:
  - Admin: `admin@taskmanager.com` / `Admin@123456`
  - Manager: `manager@taskmanager.com` / `Manager@123456`
  - User: `user1@taskmanager.com` / `User@123456`

**If you ran `seed:admin`:**
- Use admin credentials from your `.env` file

**Or create a new account:**
1. Click "Register"
2. Fill in your details
3. Select role: "manager" to create tasks

You'll be automatically logged in!

## Step 8: Create Your First Task

1. Click "Create Task" button
2. Fill in the task details:
   - Title: "My First Task"
   - Description: "Testing the task manager"
   - Type: "Simple Task"
   - Assign To: Select yourself (or create another user first)
   - Deadline: Choose a date
   - Priority: "Medium"
3. Optionally drag & drop files
4. Click "Create Task"

## Step 9: Test the System

1. **View Dashboard**: See task statistics
2. **View Tasks**: See all your tasks
3. **Update Status**: Click on a task and change its status
4. **Create Users**: Go to Users page and add team members
5. **Check Notifications**: (Real-time notifications via Socket.IO)

## Common Issues

### Port 5000 already in use
```bash
npx kill-port 5000
```

### MongoDB connection failed
- Make sure MongoDB is running: `mongod`
- Check MONGODB_URI in backend/.env

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check VITE_API_URL in frontend/.env

## Default Test Data

Want to test with multiple users?

Create these accounts via the Register page:

**Admin Account**
- Email: admin@test.com
- Password: admin123
- Role: admin

**Manager Account**
- Email: manager@test.com
- Password: manager123
- Role: manager

**User Account**
- Email: user@test.com
- Password: user123
- Role: user

## Features to Try

✅ Create a task with file attachments
✅ Create a checklist task with multiple items
✅ Assign tasks to different users
✅ Update task status and see real-time notifications
✅ Check off checklist items
✅ View dashboard statistics
✅ (Admin) View audit logs

## Next Steps

- Read [README.md](README.md) for full documentation
- Check [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) for advanced features
- Customize the frontend theme
- Add more users and test the workflow
- Integrate WhatsApp notifications (see implementation guide)

## Need Help?

- Check backend terminal for server errors
- Check browser console (F12) for frontend errors
- Ensure all dependencies are installed (`npm install`)
- Verify MongoDB is running and accessible

## Production Deployment

When ready to deploy:

1. Set `NODE_ENV=production` in backend
2. Update `JWT_SECRET` to a secure value
3. Use MongoDB Atlas for cloud database
4. Build frontend: `npm run build`
5. Deploy backend to services like Heroku, Railway, or DigitalOcean
6. Deploy frontend to Vercel, Netlify, or similar
7. Update CORS settings in backend

Happy Task Managing! 🚀
