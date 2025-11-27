# Automated Audit Log Export System

## Overview
This system automatically exports daily audit logs to Excel files every day at 9 PM, creating a comprehensive history of all system activities.

## Features

### 📊 Daily Audit Export (9 PM)
- **Schedule**: Every day at 21:00 (9 PM)
- **Location**: `backend/reports/history/`
- **Format**: Excel (.xlsx) with two sheets:
  - **Daily Audit Log**: Complete detailed logs
  - **Summary**: Statistics and breakdowns

### 📝 Excel File Contents

#### Sheet 1: Daily Audit Log
| Column | Description |
|--------|-------------|
| Timestamp | When the action occurred |
| Action | Type of action (Created, Updated, Deleted, etc.) |
| Entity Type | What was affected (Project, Task, User, Auth) |
| User Name | Who performed the action |
| User Email | Email of the user |
| User Role | Role of the user (Admin, Manager, User) |
| What | Main subject (Project name, Task title, etc.) |
| To Whom | Who was affected (assigned user, managers) |
| Project | Related project name |
| Details | Complete action details |
| IP Address | User's IP address |
| User Agent | Browser/device information |

#### Sheet 2: Summary
- Total audit logs count
- Action breakdown (how many of each action type)
- Entity breakdown (projects, tasks, users, etc.)
- Top 10 most active users

### 🎨 Excel Formatting
- **Colored headers** (Blue for main sheet, Orange for summary)
- **Alternating row colors** for easy reading
- **Borders** on all cells
- **Frozen header row** for scrolling
- **Auto-fitted columns** based on content
- **Professional styling** with proper alignment

## Complete Action Tracking

Every log entry includes:

1. **What** was done
2. **When** it happened (date and time)
3. **Who** did it (user name, email, role)
4. **To Whom** it affected (assigned users, managers)
5. **Where** (project context when applicable)
6. **Details** (complete before/after changes)

### Examples:

**Project Created:**
- What: Project "Mobile App"
- When: 2025-01-15 14:30:00
- Who: Admin (admin@example.com)
- To Whom: John Doe, Jane Smith (managers)
- Details: Created project with 2 managers

**Task Created:**
- What: Task "Implement Login"
- When: 2025-01-15 15:00:00
- Who: Manager (manager@example.com)
- To Whom: User Mike (user)
- Where: Project "Mobile App"
- Details: Assigned to Mike, deadline: 2025-01-20, priority: high

**Task Status Changed:**
- What: Task "Implement Login"
- When: 2025-01-18 10:00:00
- Who: User Mike
- To Whom: Manager
- Where: Project "Mobile App"
- Details: Status changed from pending → in-progress

## File Naming Convention
```
audit_log_YYYY-MM-DD.xlsx
```
Example: `audit_log_2025-01-15.xlsx`

## Storage Location
```
backend/
└── reports/
    └── history/
        ├── audit_log_2025-01-15.xlsx
        ├── audit_log_2025-01-16.xlsx
        └── ...
```

## Configuration

### Change Timezone
Edit `backend/src/services/cronJobs.service.js`:
```javascript
cron.schedule('0 21 * * *', async () => {
  // ...
}, {
  scheduled: true,
  timezone: "Africa/Cairo" // Change to your timezone
});
```

### Change Schedule Time
Cron format: `minute hour day month day-of-week`
```javascript
'0 21 * * *'  // 9 PM daily
'0 12 * * *'  // 12 PM daily
'30 18 * * *' // 6:30 PM daily
'0 9 * * 1'   // 9 AM every Monday
```

## Manual Export

You can also trigger exports manually:

```javascript
import { exportDailyAuditLogs, exportAuditLogsForDateRange } from './services/auditExport.service.js';

// Export specific date
await exportDailyAuditLogs(new Date('2025-01-15'));

// Export date range
await exportAuditLogsForDateRange('2025-01-01', '2025-01-31');
```

## Monitoring

The cron job logs output to the console:
```
✅ Daily audit export cron job scheduled: Every day at 9 PM
🕒 Running daily audit log export job at 9 PM...
✅ Daily audit log export completed: /path/to/file.xlsx
📊 Total logs exported: 156
```

## Benefits

1. **Complete History**: Never lose track of who did what and when
2. **Compliance**: Meet audit requirements with detailed records
3. **Analysis**: Use Excel to analyze trends and patterns
4. **Accountability**: Clear trail of all actions by all users
5. **Automatic**: No manual intervention required
6. **Organized**: Files sorted by date in dedicated folder
7. **Professional**: Well-formatted, ready-to-share reports

## Supported Actions

- Project: Created, Updated, Deleted, Manager Added/Removed
- Task: Created, Updated, Deleted, Status Changed
- Checklist: Item Checked/Unchecked
- User: Created, Updated, Deleted
- Auth: Login, First Login, Logout, Password Set

## Notes

- Export runs for the previous day's data (yesterday)
- If no logs exist for a day, no file is created
- Files are automatically organized by date
- Each export includes complete IP and browser information
- All timestamps are in local server time
