# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│                     http://localhost:5173                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  Login   │  │Dashboard │  │  Tasks   │  │ Create   │       │
│  │ Register │  │   Page   │  │   Page   │  │   Task   │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              AuthContext (State Management)                │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────┐          ┌──────────────────┐            │
│  │   API Service    │          │  Socket Service   │            │
│  │   (Axios HTTP)   │          │   (Socket.IO)     │            │
│  └──────────────────┘          └──────────────────┘            │
│         │                               │                        │
└─────────┼───────────────────────────────┼────────────────────────┘
          │                               │
          │ HTTP REST API                 │ WebSocket
          │ (JSON)                        │ (Real-time)
          ▼                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express + Socket.IO)               │
│                     http://localhost:5000                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    Socket.IO Server                       │   │
│  │              (Real-time Notifications)                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐               │
│  │   Auth     │  │   Task     │  │   User     │               │
│  │   Routes   │  │   Routes   │  │   Routes   │               │
│  └────────────┘  └────────────┘  └────────────┘               │
│         │                │                │                      │
│         ▼                ▼                ▼                      │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐               │
│  │   Auth     │  │   Task     │  │   User     │               │
│  │ Controller │  │ Controller │  │ Controller │               │
│  └────────────┘  └────────────┘  └────────────┘               │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                     Middleware Layer                       │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐               │  │
│  │  │   Auth   │  │  Upload  │  │  Audit   │               │  │
│  │  │   (JWT)  │  │ (Multer) │  │   Log    │               │  │
│  │  └──────────┘  └──────────┘  └──────────┘               │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                      Data Models                           │  │
│  │   User │ Task │ Notification │ AuditLog                   │  │
│  └───────────────────────────────────────────────────────────┘  │
│         │                                                         │
└─────────┼─────────────────────────────────────────────────────────┘
          │ Mongoose ODM
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                        MongoDB Database                          │
│                   mongodb://localhost:27017                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  users   │  │  tasks   │  │notifications│ │auditlogs│       │
│  │          │  │          │  │          │  │          │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        File System                               │
│                    backend/uploads/                              │
├─────────────────────────────────────────────────────────────────┤
│  Images │ PDFs │ Documents │ Audio │ Video                      │
└─────────────────────────────────────────────────────────────────┘
```

## Request Flow Diagrams

### 1. Task Creation Flow

```
Manager                Frontend              Backend              Database
   │                      │                     │                    │
   │  Fill form &         │                     │                    │
   │  upload files        │                     │                    │
   │─────────────────────>│                     │                    │
   │                      │  POST /api/tasks    │                    │
   │                      │  (multipart/form)   │                    │
   │                      │────────────────────>│                    │
   │                      │                     │  Upload files      │
   │                      │                     │  (Multer)          │
   │                      │                     │                    │
   │                      │                     │  Save task         │
   │                      │                     │───────────────────>│
   │                      │                     │                    │
   │                      │                     │  Create            │
   │                      │                     │  notification      │
   │                      │                     │───────────────────>│
   │                      │                     │                    │
   │                      │                     │  Create audit log  │
   │                      │                     │───────────────────>│
   │                      │                     │                    │
   │                      │  Task created       │                    │
   │                      │<────────────────────│                    │
   │  Success message     │                     │                    │
   │<─────────────────────│                     │                    │
   │                      │                     │                    │
   │                      │  Socket.IO          │                    │
   │                      │  notification       │                    │
User <──────────────────────────────────────────┘                    │
   │  Real-time alert    │                                           │
   │                                                                  │
```

### 2. Authentication Flow

```
User                Frontend              Backend              Database
 │                     │                     │                    │
 │  Enter email &      │                     │                    │
 │  password           │                     │                    │
 │────────────────────>│                     │                    │
 │                     │  POST /api/auth/    │                    │
 │                     │  login              │                    │
 │                     │────────────────────>│                    │
 │                     │                     │  Find user by      │
 │                     │                     │  email             │
 │                     │                     │───────────────────>│
 │                     │                     │<───────────────────│
 │                     │                     │  User found        │
 │                     │                     │                    │
 │                     │                     │  Compare password  │
 │                     │                     │  (bcrypt)          │
 │                     │                     │                    │
 │                     │                     │  Generate JWT      │
 │                     │                     │  token             │
 │                     │                     │                    │
 │                     │                     │  Create audit log  │
 │                     │                     │───────────────────>│
 │                     │                     │                    │
 │                     │  Return token &     │                    │
 │                     │  user data          │                    │
 │                     │<────────────────────│                    │
 │  Redirect to        │                     │                    │
 │  dashboard          │  Store in           │                    │
 │<────────────────────│  localStorage       │                    │
 │                     │                     │                    │
 │                     │  Connect Socket.IO  │                    │
 │                     │────────────────────>│                    │
 │                     │  Emit 'authenticate'│                    │
 │                     │────────────────────>│                    │
 │                     │                     │  Join user room    │
 │                                                                 │
```

### 3. Real-time Notification Flow

```
User A              Backend              Socket.IO           User B
(Assignee)                                                  (Manager)
   │                   │                     │                  │
   │  Update task      │                     │                  │
   │  status           │                     │                  │
   │──────────────────>│                     │                  │
   │                   │  Save to DB         │                  │
   │                   │                     │                  │
   │                   │  Create             │                  │
   │                   │  notification       │                  │
   │                   │                     │                  │
   │                   │  Emit to user       │                  │
   │                   │  room (Manager)     │                  │
   │                   │────────────────────>│                  │
   │                   │                     │  Deliver to      │
   │                   │                     │  Manager's       │
   │                   │                     │  socket          │
   │                   │                     │─────────────────>│
   │                   │                     │                  │
   │                   │                     │   Toast/Alert    │
   │                   │                     │   notification   │
   │                                                            │
```

## Data Model Relationships

```
┌──────────────┐
│    User      │
│ ─────────────│
│ _id          │<──────────┐
│ name         │           │
│ email        │           │
│ password     │           │ createdBy
│ role         │           │
└──────────────┘           │
       │                   │
       │ assignedTo        │
       │                   │
       ▼                   │
┌──────────────┐           │
│    Task      │           │
│ ─────────────│           │
│ _id          │           │
│ title        │           │
│ description  │───────────┘
│ type         │
│ checklist[]  │
│ attachments[]│
│ assignedTo   │──┐
│ createdBy    │  │
│ status       │  │
│ priority     │  │
│ deadline     │  │
└──────────────┘  │
       │          │
       │          │
       ▼          │
┌──────────────┐  │
│Notification  │  │
│ ─────────────│  │
│ _id          │  │
│ recipient    │<─┘
│ sender       │
│ type         │
│ title        │
│ message      │
│ task         │
│ isRead       │
└──────────────┘

┌──────────────┐
│  AuditLog    │
│ ─────────────│
│ _id          │
│ user         │──> User
│ action       │
│ entity       │
│ entityId     │
│ details      │
│ ipAddress    │
│ userAgent    │
└──────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Security Layers                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Layer 1: Network                                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • HTTPS (Production)                                  │   │
│  │ • CORS whitelist                                      │   │
│  │ • Helmet security headers                             │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Layer 2: Authentication                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • JWT tokens (30-day expiration)                      │   │
│  │ • Password hashing (bcrypt, 10 rounds)                │   │
│  │ • Token validation on every request                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Layer 3: Authorization                                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • Role-based access control (RBAC)                    │   │
│  │ • Route protection middleware                         │   │
│  │ • Resource ownership validation                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Layer 4: Input Validation                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • File type validation                                │   │
│  │ • File size limits                                    │   │
│  │ • Input sanitization                                  │   │
│  │ • Express-validator (ready for use)                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Layer 5: Data Security                                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • Password never stored in plain text                 │   │
│  │ • Sensitive data excluded from responses              │   │
│  │ • Secure file storage                                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Layer 6: Audit & Monitoring                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • All actions logged                                  │   │
│  │ • IP tracking                                         │   │
│  │ • Request logging (Morgan)                            │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Production Setup                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │               Load Balancer (Optional)               │    │
│  │                   nginx / AWS ALB                    │    │
│  └─────────────────────────────────────────────────────┘    │
│                            │                                 │
│              ┌─────────────┴─────────────┐                  │
│              ▼                           ▼                  │
│  ┌───────────────────┐       ┌───────────────────┐         │
│  │  Frontend Server  │       │  Backend Server   │         │
│  │   (Static Files)  │       │   (Node.js API)   │         │
│  │                   │       │                   │         │
│  │  Vercel/Netlify   │       │  Heroku/Railway   │         │
│  │  or nginx         │       │  or DigitalOcean  │         │
│  └───────────────────┘       └───────────────────┘         │
│                                       │                      │
│                                       │                      │
│                      ┌────────────────┴──────────────┐      │
│                      ▼                               ▼      │
│          ┌──────────────────┐           ┌──────────────┐   │
│          │  MongoDB Atlas   │           │ File Storage │   │
│          │  (Cloud DB)      │           │  AWS S3 or   │   │
│          │                  │           │  similar     │   │
│          └──────────────────┘           └──────────────┘   │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## File Upload Process

```
┌──────────────────────────────────────────────────────────┐
│              File Upload Architecture                     │
├──────────────────────────────────────────────────────────┤
│                                                            │
│  1. Client Side (React Dropzone)                         │
│     ┌──────────────────────────────────────────┐         │
│     │ User drags/drops files                    │         │
│     │ File validation (client)                  │         │
│     │ Preview generation                        │         │
│     │ Add to FormData                           │         │
│     └──────────────────────────────────────────┘         │
│                      │                                    │
│                      ▼                                    │
│  2. HTTP Upload (multipart/form-data)                    │
│     ┌──────────────────────────────────────────┐         │
│     │ POST /api/tasks with files                │         │
│     │ Content-Type: multipart/form-data         │         │
│     └──────────────────────────────────────────┘         │
│                      │                                    │
│                      ▼                                    │
│  3. Server Processing (Multer)                           │
│     ┌──────────────────────────────────────────┐         │
│     │ • Validate file type                      │         │
│     │ • Check file size (< 50MB)                │         │
│     │ • Generate unique filename                │         │
│     │ • Save to disk (backend/uploads/)         │         │
│     │ • Return file metadata                    │         │
│     └──────────────────────────────────────────┘         │
│                      │                                    │
│                      ▼                                    │
│  4. Database Storage                                      │
│     ┌──────────────────────────────────────────┐         │
│     │ Store in task.attachments array:          │         │
│     │ {                                         │         │
│     │   filename: "file-123.pdf",               │         │
│     │   originalName: "document.pdf",           │         │
│     │   path: "/uploads/file-123.pdf",          │         │
│     │   mimetype: "application/pdf",            │         │
│     │   size: 1024000                           │         │
│     │ }                                         │         │
│     └──────────────────────────────────────────┘         │
│                      │                                    │
│                      ▼                                    │
│  5. File Access                                           │
│     ┌──────────────────────────────────────────┐         │
│     │ GET /uploads/{filename}                   │         │
│     │ Express static middleware serves file     │         │
│     └──────────────────────────────────────────┘         │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

## Role-Based Access Matrix

```
┌──────────────────────────────────────────────────────────────┐
│                  Permission Matrix                            │
├────────────────┬────────┬─────────┬────────┬────────────────┤
│    Feature     │  User  │ Manager │ Admin  │   Guest        │
├────────────────┼────────┼─────────┼────────┼────────────────┤
│ View own tasks │   ✓    │    ✓    │   ✓    │       ✗        │
│ View all tasks │   ✗    │    ~    │   ✓    │       ✗        │
│ Create tasks   │   ✗    │    ✓    │   ✓    │       ✗        │
│ Update tasks   │   ~    │    ✓    │   ✓    │       ✗        │
│ Delete tasks   │   ✗    │    ✓    │   ✓    │       ✗        │
│ Upload files   │   ✓    │    ✓    │   ✓    │       ✗        │
│ Update status  │   ✓    │    ✓    │   ✓    │       ✗        │
│ Check items    │   ✓    │    ✓    │   ✓    │       ✗        │
│ View users     │   ✗    │    ~    │   ✓    │       ✗        │
│ Create users   │   ✗    │    ✓    │   ✓    │       ✗        │
│ Edit users     │   ✗    │    ✓    │   ✓    │       ✗        │
│ Delete users   │   ✗    │    ✗    │   ✓    │       ✗        │
│ View audit logs│   ✗    │    ✗    │   ✓    │       ✗        │
│ View analytics │   ~    │    ✓    │   ✓    │       ✗        │
│ Notifications  │   ✓    │    ✓    │   ✓    │       ✗        │
└────────────────┴────────┴─────────┴────────┴────────────────┘

Legend:
✓ = Full access
~ = Limited access (own resources only)
✗ = No access
```

## Technology Stack Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  React 18 │ Material-UI │ React Router │ Axios          │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                  Application Layer                       │
│  Express 5 │ Socket.IO │ JWT │ Multer │ Bcrypt          │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                    Data Layer                            │
│  MongoDB │ Mongoose │ File System                        │
└─────────────────────────────────────────────────────────┘
```

This architecture provides:
- ✅ Scalability (horizontal scaling possible)
- ✅ Security (multiple layers)
- ✅ Real-time capabilities (Socket.IO)
- ✅ Maintainability (clear separation of concerns)
- ✅ Flexibility (easy to extend)
