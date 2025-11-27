import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import AuditLog from '../models/AuditLog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create reports directory if it doesn't exist
const reportsDir = path.join(__dirname, '../../reports/history');
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

export const exportDailyAuditLogs = async (date = new Date()) => {
  try {
    // Set date range for the day
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch all audit logs for the day
    const logs = await AuditLog.find({
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    if (logs.length === 0) {
      console.log(`No audit logs found for ${date.toLocaleDateString()}`);
      return null;
    }

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Task Management System';
    workbook.created = new Date();

    // Add worksheet
    const worksheet = workbook.addWorksheet('Daily Audit Log', {
      properties: { tabColor: { argb: 'FF00FF00' } }
    });

    // Define columns
    worksheet.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 20 },
      { header: 'Action', key: 'action', width: 25 },
      { header: 'Entity Type', key: 'entity', width: 15 },
      { header: 'User Name', key: 'userName', width: 20 },
      { header: 'User Email', key: 'userEmail', width: 25 },
      { header: 'User Role', key: 'userRole', width: 12 },
      { header: 'What', key: 'what', width: 30 },
      { header: 'To Whom', key: 'toWhom', width: 25 },
      { header: 'Project', key: 'project', width: 25 },
      { header: 'Details', key: 'details', width: 50 },
      { header: 'IP Address', key: 'ipAddress', width: 15 },
      { header: 'User Agent', key: 'userAgent', width: 40 }
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 25;

    // Add data rows
    logs.forEach((log) => {
      const details = log.details || {};

      // Extract main information
      let what = '';
      let toWhom = '';
      let project = '';
      let detailsText = '';

      // Project actions
      if (log.action === 'project_created') {
        what = `Project: ${details.projectName}`;
        toWhom = details.managers || 'None';
        project = details.projectName;
        detailsText = `Created project with managers: ${details.managers}. Description: ${details.description || 'N/A'}`;
      } else if (log.action === 'project_updated') {
        what = `Project: ${details.projectName}`;
        project = details.projectName;
        const changes = details.changes ? Object.entries(details.changes).map(([key, value]) => `${key}: ${value}`).join(', ') : 'No changes';
        detailsText = `Updated project. Changes: ${changes}`;
      } else if (log.action === 'project_deleted') {
        what = `Project: ${details.projectName}`;
        project = details.projectName;
        detailsText = `Deleted project: ${details.projectName}`;
      }

      // Task actions
      else if (log.action === 'task_created') {
        what = `Task: ${details.taskTitle}`;
        toWhom = `${details.assignedToName} (${details.assignedToRole})`;
        project = details.projectName;
        detailsText = `Created task "${details.taskTitle}" for ${details.assignedToName} in project "${details.projectName}". Deadline: ${details.deadline}, Priority: ${details.priority}`;
      } else if (log.action === 'task_updated') {
        what = `Task: ${details.taskTitle}`;
        project = details.projectName;
        const changes = details.changes ? Object.entries(details.changes).map(([key, value]) => `${key}: ${value}`).join(', ') : 'No changes';
        detailsText = `Updated task "${details.taskTitle}" in project "${details.projectName}". Changes: ${changes}`;
      } else if (log.action === 'task_status_changed') {
        what = `Task: ${details.taskTitle}`;
        project = details.projectName;
        detailsText = `Changed status of task "${details.taskTitle}" in project "${details.projectName}". Status: ${details.statusChange}${details.completedAt ? `. Completed at: ${details.completedAt}` : ''}`;
      } else if (log.action === 'task_deleted') {
        what = `Task: ${details.taskTitle}`;
        project = details.projectName;
        detailsText = `Deleted task "${details.taskTitle}" from project "${details.projectName}". Was assigned to: ${details.assignedToName}, Status: ${details.status}, Priority: ${details.priority}`;
      } else if (log.action === 'checklist_item_checked' || log.action === 'checklist_item_unchecked') {
        what = `Checklist Item: ${details.checklistItem}`;
        project = details.projectName;
        detailsText = `${log.action === 'checklist_item_checked' ? 'Checked' : 'Unchecked'} item "${details.checklistItem}" in task "${details.taskTitle}" (project: "${details.projectName}"). Progress: ${details.progress}`;
      }

      // User actions
      else if (log.action === 'user_created') {
        what = `User: ${details.email}`;
        detailsText = `Created user ${details.email} with role: ${details.role}`;
      }

      // Auth actions
      else if (log.action === 'login' || log.action === 'first_login') {
        what = log.action === 'first_login' ? 'First Login' : 'Login';
        detailsText = `User ${details.email || log.user?.email} logged in`;
      }

      // Default
      else {
        detailsText = JSON.stringify(details);
      }

      worksheet.addRow({
        timestamp: log.createdAt.toLocaleString(),
        action: formatAction(log.action),
        entity: log.entity.charAt(0).toUpperCase() + log.entity.slice(1),
        userName: log.user?.name || 'Unknown',
        userEmail: log.user?.email || 'Unknown',
        userRole: log.user?.role || 'Unknown',
        what,
        toWhom,
        project,
        details: detailsText,
        ipAddress: log.ipAddress || 'N/A',
        userAgent: log.userAgent || 'N/A'
      });
    });

    // Auto-fit columns based on content
    worksheet.columns.forEach((column) => {
      const lengths = column.values.map(v => v ? v.toString().length : 10);
      const maxLength = Math.max(...lengths.filter(v => typeof v === 'number'));
      column.width = Math.min(maxLength + 2, 60);
    });

    // Add alternating row colors
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1 && rowNumber % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF0F0F0' }
        };
      }
    });

    // Add borders to all cells
    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFD0D0D0' } },
          left: { style: 'thin', color: { argb: 'FFD0D0D0' } },
          bottom: { style: 'thin', color: { argb: 'FFD0D0D0' } },
          right: { style: 'thin', color: { argb: 'FFD0D0D0' } }
        };
      });
    });

    // Freeze header row
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    // Add summary sheet
    const summarySheet = workbook.addWorksheet('Summary', {
      properties: { tabColor: { argb: 'FFFF9900' } }
    });

    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Count', key: 'count', width: 15 }
    ];

    // Style header
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFF9900' }
    };

    // Calculate summary statistics
    const actionCounts = {};
    const entityCounts = {};
    const userCounts = {};

    logs.forEach((log) => {
      actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
      entityCounts[log.entity] = (entityCounts[log.entity] || 0) + 1;
      if (log.user?.name) {
        userCounts[log.user.name] = (userCounts[log.user.name] || 0) + 1;
      }
    });

    summarySheet.addRow({ metric: 'Total Audit Logs', count: logs.length });
    summarySheet.addRow({ metric: '', count: '' });
    summarySheet.addRow({ metric: 'Actions Breakdown', count: '' }).font = { bold: true };

    Object.entries(actionCounts).forEach(([action, count]) => {
      summarySheet.addRow({ metric: `  ${formatAction(action)}`, count });
    });

    summarySheet.addRow({ metric: '', count: '' });
    summarySheet.addRow({ metric: 'Entity Breakdown', count: '' }).font = { bold: true };

    Object.entries(entityCounts).forEach(([entity, count]) => {
      summarySheet.addRow({ metric: `  ${entity.charAt(0).toUpperCase() + entity.slice(1)}`, count });
    });

    summarySheet.addRow({ metric: '', count: '' });
    summarySheet.addRow({ metric: 'Top Users', count: '' }).font = { bold: true };

    Object.entries(userCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([user, count]) => {
        summarySheet.addRow({ metric: `  ${user}`, count });
      });

    // Save file
    const fileName = `audit_log_${date.toISOString().split('T')[0]}.xlsx`;
    const filePath = path.join(reportsDir, fileName);

    await workbook.xlsx.writeFile(filePath);

    console.log(`✅ Daily audit log exported successfully: ${filePath}`);
    console.log(`📊 Total logs exported: ${logs.length}`);

    return filePath;
  } catch (error) {
    console.error('Error exporting daily audit logs:', error);
    throw error;
  }
};

const formatAction = (action) => {
  return action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

// Export function for manual trigger
export const exportAuditLogsForDateRange = async (startDate, endDate) => {
  try {
    const logs = await AuditLog.find({
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Audit Logs');

    // Same column structure as daily export
    worksheet.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 20 },
      { header: 'Action', key: 'action', width: 25 },
      { header: 'Entity Type', key: 'entity', width: 15 },
      { header: 'User Name', key: 'userName', width: 20 },
      { header: 'User Email', key: 'userEmail', width: 25 },
      { header: 'User Role', key: 'userRole', width: 12 },
      { header: 'What', key: 'what', width: 30 },
      { header: 'To Whom', key: 'toWhom', width: 25 },
      { header: 'Project', key: 'project', width: 25 },
      { header: 'Details', key: 'details', width: 50 }
    ];

    logs.forEach((log) => {
      worksheet.addRow({
        timestamp: log.createdAt.toLocaleString(),
        action: formatAction(log.action),
        entity: log.entity,
        userName: log.user?.name || 'Unknown',
        userEmail: log.user?.email || 'Unknown',
        userRole: log.user?.role || 'Unknown',
        what: log.details?.taskTitle || log.details?.projectName || log.details?.email || 'N/A',
        toWhom: log.details?.assignedToName || log.details?.managers || 'N/A',
        project: log.details?.projectName || 'N/A',
        details: JSON.stringify(log.details)
      });
    });

    const fileName = `audit_log_${new Date(startDate).toISOString().split('T')[0]}_to_${new Date(endDate).toISOString().split('T')[0]}.xlsx`;
    const filePath = path.join(reportsDir, fileName);

    await workbook.xlsx.writeFile(filePath);

    return filePath;
  } catch (error) {
    console.error('Error exporting audit logs for date range:', error);
    throw error;
  }
};
