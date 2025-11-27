# User Management System

## Overview
The user management system provides comprehensive role-based dashboards for both Admin and Manager users to manage team members.

## Features by Role

### Admin User Management
Admins have full control over all users in the system:

**Dashboard Statistics:**
- Total Users count
- Active Users count
- Inactive Users count
- Managers count

**Role Distribution Panel:**
- Visual breakdown showing counts of Admins, Managers, and Users

**Capabilities:**
- View ALL users (Admins, Managers, and Users)
- Create new Admins, Managers, or Users
- Edit any user's details:
  - Name
  - Email (cannot be changed after creation)
  - Password (optional when editing)
  - Role (Admin/Manager/User)
  - Active/Inactive status
- Enable/Disable any user with toggle button
- Cannot modify own account (safety feature)

**Access:** Navigate to `/users` when logged in as Admin

### Manager User Management
Managers can manage their team of regular users:

**Dashboard Statistics:**
- Total Users count
- Active Users count
- Inactive Users count

**Capabilities:**
- View ALL regular users (role: 'user')
- Create new Users only
- Edit user details:
  - Name
  - Email (cannot be changed after creation)
  - Password (optional when editing)
  - Active/Inactive status
  - Role is locked to 'user' (cannot be changed)
- Enable/Disable users with toggle button
- Cannot modify own account (safety feature)

**Access:** Navigate to `/users` when logged in as Manager

## Backend Implementation

### API Endpoints
All endpoints require authentication (`protect` middleware):

**GET /api/users**
- Authorization: Admin, Manager
- Admin: Returns all users
- Manager: Returns only users with role 'user'
- Response: Array of user objects (password excluded)

**POST /api/users**
- Authorization: Admin, Manager
- Admin: Can create Admin, Manager, or User
- Manager: Can only create Users (role forced to 'user')
- Required fields: name, email, password, role
- Response: Created user object

**PUT /api/users/:id**
- Authorization: Admin, Manager
- Updates user details
- Password is optional (leave blank to keep current)
- Logs audit trail
- Response: Updated user object

**DELETE /api/users/:id**
- Authorization: Admin only
- Deletes user permanently
- Logs audit trail
- Response: Success message

### Security Features
- All passwords are hashed with bcrypt before storage
- JWT authentication required for all endpoints
- Role-based authorization checks
- Audit logs created for all user management actions
- Email uniqueness validation
- Cannot modify own account (UI protection)

## Frontend Implementation

### File Location
`frontend/src/pages/Users.jsx`

### Key Components

**Statistics Dashboard:**
- Grid layout with Material-UI Cards
- Icons matching each statistic type
- Real-time count updates

**Users Table:**
- Avatar display with user initials
- Email and name display
- Role badges with icons (Admin/Manager/User)
- Status chips (Active/Inactive)
- Creation date
- Action buttons (Edit, Enable/Disable)
- "You" badge on current user's row

**Create/Edit Dialog:**
- Full name input (required)
- Email input (required, disabled when editing)
- Password input (required for new users, optional for editing)
- Role selection (based on current user's role)
- Active/Inactive toggle switch (editing only)
- Informational note about Manager role (Admin only)

### User Experience Features
- Loading states during API calls
- Error messages displayed in alerts
- Confirmation for status changes
- Disabled state for own account
- Responsive design
- Tooltip hints on action buttons
- Avatar colors match user status (active=primary, inactive=grey)

## Usage Examples

### Creating a Manager (Admin only)
1. Navigate to `/users`
2. Click "Create Manager/User" button
3. Fill in:
   - Full Name: "John Manager"
   - Email: "john@company.com"
   - Password: "SecurePass123"
   - Role: Select "Manager"
4. Click "Create User"
5. Manager appears in table with orange Manager badge

### Creating a User (Admin or Manager)
1. Navigate to `/users`
2. Click "Create User" or "Create Manager/User" button
3. Fill in:
   - Full Name: "Jane Doe"
   - Email: "jane@company.com"
   - Password: "SecurePass123"
   - Role: "User" (automatically selected for Managers)
4. Click "Create User"
5. User appears in table with blue User badge

### Editing a User
1. Find user in table
2. Click edit icon (pencil)
3. Modify desired fields:
   - Update name if needed
   - Change password (or leave blank to keep current)
   - Toggle Active/Inactive status
   - Admin: Can change role
4. Click "Update User"
5. Changes reflected immediately in table

### Disabling a User
1. Find user in table
2. Click block/check icon in Actions column
3. User status immediately changes to Inactive
4. Inactive users cannot log in
5. Click again to re-enable

## Database Schema

### User Model Fields
- `_id`: MongoDB ObjectId (auto-generated)
- `name`: String (required, trimmed)
- `email`: String (required, unique, lowercase)
- `password`: String (required, hashed)
- `role`: String enum ['admin', 'manager', 'user'] (default: 'user')
- `isActive`: Boolean (default: true)
- `avatar`: String (optional)
- `createdBy`: ObjectId reference to User
- `createdAt`: Date (auto-generated)
- `updatedAt`: Date (auto-generated)

## Permissions Matrix

| Action | Admin | Manager | User |
|--------|-------|---------|------|
| View All Users | ✓ | ✗ | ✗ |
| View Regular Users | ✓ | ✓ | ✗ |
| Create Admin | ✓ | ✗ | ✗ |
| Create Manager | ✓ | ✗ | ✗ |
| Create User | ✓ | ✓ | ✗ |
| Edit Admin | ✓ | ✗ | ✗ |
| Edit Manager | ✓ | ✗ | ✗ |
| Edit User | ✓ | ✓ | ✗ |
| Delete User | ✓ | ✗ | ✗ |
| Change Role | ✓ | ✗ | ✗ |
| Enable/Disable User | ✓ | ✓ | ✗ |

## Audit Trail
All user management actions are logged in the AuditLog collection:
- `user_created`: When new user is created
- `user_updated`: When user details are modified
- `user_deleted`: When user is deleted

Each log includes:
- Performing user ID
- Action type
- Target user ID
- Changes made
- IP address
- User agent
- Timestamp

## Testing

### Test as Admin
1. Seed database: `cd backend && npm run seed:all`
2. Login as admin:
   - Email: admin@taskmanager.com
   - Password: Admin@123456
3. Navigate to Users page
4. Verify you see all users (admin, manager, regular users)
5. Create a new manager
6. Edit a user's role
7. Disable/enable a user

### Test as Manager
1. Login as manager:
   - Email: manager@taskmanager.com
   - Password: Manager@123456
2. Navigate to Users page
3. Verify you only see regular users
4. Create a new user
5. Try to edit a user (role dropdown should be disabled)
6. Disable/enable a user

## Future Enhancements
- Bulk user operations (multi-select)
- User import from CSV
- Email verification on creation
- Password reset functionality
- Advanced filtering and search
- User activity timeline
- Export users to CSV/Excel
