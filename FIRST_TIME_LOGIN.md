# First-Time Login Password Setup

## Overview
New users created by Admin or Manager are no longer required to have a password set during creation. Instead, they will set their own password on their first login, providing better security and user experience.

## How It Works

### For Admins/Managers (Creating Users)
1. Navigate to Users page (`/users`)
2. Click "Create Manager/User" or "Create User" button
3. Fill in user details:
   - Full Name
   - Email
   - Role (Admin/Manager/User based on permissions)
   - **NO PASSWORD REQUIRED**
4. Click "Create User"
5. A note confirms: "New users will be prompted to set their password on first login"

### For New Users (First Login)
1. Navigate to the login page
2. Enter **only your email address**
3. Leave the password field **empty**
4. Click "Login"
5. You'll be redirected to the Set Password page
6. Enter and confirm your new password (minimum 6 characters)
7. Click "Set Password & Continue"
8. You'll be redirected to your dashboard

### For Existing Users (Subsequent Logins)
1. Enter email and password
2. Login as normal

## Technical Implementation

### Backend Changes

#### User Model (`backend/src/models/User.js`)
Added two new fields:
```javascript
password: {
  type: String,
  required: false,  // Changed from true
  default: null
},
requirePasswordChange: {
  type: Boolean,
  default: true  // New users need to set password
}
```

Updated pre-save hook to handle null passwords:
```javascript
userSchema.pre('save', async function() {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 10);
  this.requirePasswordChange = false;  // Set to false when password is set
});
```

#### Auth Controller (`backend/src/controllers/auth.controller.js`)

**New `setPassword` endpoint:**
```javascript
POST /api/auth/set-password
Body: { password: string }
```

**Updated `login` endpoint:**
- Checks if user has `requirePasswordChange` flag
- Allows login without password for first-time users
- Returns `requirePasswordChange: true` flag in response
- Creates audit log for first login

#### Routes (`backend/src/routes/auth.routes.js`)
Added new route:
```javascript
router.post('/set-password', protect, setPassword);
```

### Frontend Changes

#### New SetPassword Page (`frontend/src/pages/SetPassword.jsx`)
Features:
- Clean, centered layout with lock reset icon
- Password and confirm password fields
- Password visibility toggles
- Validation (minimum 6 characters, passwords match)
- Security tips display
- Automatic redirect to dashboard after success

#### Updated Login Page (`frontend/src/pages/Login.jsx`)
- Password field is now optional
- Helper text: "First-time users: leave empty and enter only your email"
- Checks `requirePasswordChange` flag in response
- Redirects to `/set-password` if flag is true

#### Updated App Router (`frontend/src/App.jsx`)
- Added `/set-password` route
- Updated `PrivateRoute` to check `requirePasswordChange` flag
- Redirects users to set-password page if needed (except when already on that page)

#### Updated AuthContext (`frontend/src/context/AuthContext.jsx`)
- Exported `setUser` function for updating user after password is set

#### Updated API Services (`frontend/src/services/api.js`)
Added new method:
```javascript
authAPI.setPassword(data)
```

#### Updated Users Page (`frontend/src/pages/Users.jsx`)
- Removed password field from create user dialog
- Password field only shown when editing existing users
- Added informational note about first-time login

## Security Features

### Password Requirements
- Minimum 6 characters
- Validation on both frontend and backend
- Password confirmation field prevents typos

### Security Flow
1. User is created without password
2. Email is the unique identifier
3. On first login with just email, user gets temporary token
4. User must set password before accessing any other pages
5. After password is set, `requirePasswordChange` flag is set to false
6. Subsequent logins require email AND password

### Audit Logging
All password-related actions are logged:
- `first_login`: When user logs in for the first time
- `password_set`: When user sets their password
- `user_created`: When admin/manager creates a new user

## User Experience Benefits

### For Admins/Managers
- Faster user creation (no need to generate or communicate passwords)
- No password management burden
- No need to securely share passwords with new users
- Cleaner, simpler user creation form

### For New Users
- Choose their own secure password
- No temporary password to remember and change
- Better security (password never transmitted during account creation)
- Clear onboarding flow

## Migration Notes

### Existing Users
Existing users with passwords continue to work normally. The `requirePasswordChange` flag defaults to `false` for users created with passwords.

### Database Migration
No migration required. The new fields have default values:
- `password`: defaults to `null`
- `requirePasswordChange`: defaults to `true`

### Seeding Scripts
Update seeding scripts to include passwords for admin/test accounts:
```javascript
const admin = await User.create({
  name: 'Admin User',
  email: 'admin@taskmanager.com',
  password: 'Admin@123456',  // Still required for seeded users
  role: 'admin',
  requirePasswordChange: false
});
```

## Testing Instructions

### Test New User Flow
1. Start backend and frontend servers
2. Login as Admin (admin@taskmanager.com)
3. Navigate to Users page
4. Create a new user (e.g., "Test User" / test@example.com)
5. Logout
6. On login page, enter: test@example.com (leave password empty)
7. Click Login
8. Verify redirect to Set Password page
9. Set password: "Test@123456"
10. Verify redirect to dashboard
11. Logout
12. Login again with email AND password
13. Verify normal login flow

### Test Existing User Flow
1. Login as Manager (manager@taskmanager.com / Manager@123456)
2. Verify normal login with password works
3. Logout and login again
4. Verify consistent behavior

## API Documentation

### Set Password
```http
POST /api/auth/set-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "password": "SecurePassword123"
}
```

**Response (Success):**
```json
{
  "_id": "user_id",
  "name": "User Name",
  "email": "user@example.com",
  "role": "user",
  "requirePasswordChange": false,
  "token": "new_jwt_token"
}
```

**Response (Error):**
```json
{
  "message": "Password must be at least 6 characters"
}
```

### Login (First Time)
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": ""
}
```

**Response:**
```json
{
  "_id": "user_id",
  "name": "New User",
  "email": "newuser@example.com",
  "role": "user",
  "requirePasswordChange": true,
  "token": "jwt_token"
}
```

### Login (Existing User)
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "existinguser@example.com",
  "password": "UserPassword123"
}
```

**Response:**
```json
{
  "_id": "user_id",
  "name": "Existing User",
  "email": "existinguser@example.com",
  "role": "user",
  "requirePasswordChange": false,
  "token": "jwt_token"
}
```

## Files Modified

### Backend
- `backend/src/models/User.js` - Added requirePasswordChange field, made password optional
- `backend/src/controllers/auth.controller.js` - Added setPassword function, updated login logic
- `backend/src/routes/auth.routes.js` - Added set-password route

### Frontend
- `frontend/src/pages/SetPassword.jsx` - NEW FILE - Password setup page
- `frontend/src/pages/Login.jsx` - Updated to handle first-time login
- `frontend/src/pages/Users.jsx` - Removed password from create dialog
- `frontend/src/App.jsx` - Added set-password route, updated PrivateRoute
- `frontend/src/context/AuthContext.jsx` - Exported setUser
- `frontend/src/services/api.js` - Added setPassword API method

## Future Enhancements
- Email notification with login instructions when user is created
- Password strength meter on set password page
- Configurable password requirements (length, complexity)
- Password reset/forgot password functionality
- Optional: Send one-time login link via email
