import cron from 'node-cron';
import { exportDailyAuditLogs } from './auditExport.service.js';

// Schedule daily audit log export at 9 PM (21:00)
export const scheduleDailyAuditExport = () => {
  // Cron format: minute hour day month day-of-week
  // '0 21 * * *' = At 21:00 (9 PM) every day
  cron.schedule('0 21 * * *', async () => {
    console.log('🕒 Running daily audit log export job at 9 PM...');

    try {
      // Export logs for the current day
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const filePath = await exportDailyAuditLogs(yesterday);

      if (filePath) {
        console.log(`✅ Daily audit log export completed: ${filePath}`);
      } else {
        console.log('ℹ️ No audit logs to export for today');
      }
    } catch (error) {
      console.error('❌ Error during daily audit log export:', error);
    }
  }, {
    scheduled: true,
    timezone: "Africa/Cairo" // Change this to your timezone
  });

  console.log('✅ Daily audit export cron job scheduled: Every day at 9 PM');
};

// Additional cron jobs can be added here
export const scheduleWeeklyReport = () => {
  // Run every Sunday at 9 PM
  cron.schedule('0 21 * * 0', async () => {
    console.log('🕒 Running weekly audit summary...');
    // Add weekly summary logic here
  });
};

export const scheduleMonthlyReport = () => {
  // Run on the first day of each month at 9 PM
  cron.schedule('0 21 1 * *', async () => {
    console.log('🕒 Running monthly audit summary...');
    // Add monthly summary logic here
  });
};

// Initialize all cron jobs
export const initializeCronJobs = () => {
  scheduleDailyAuditExport();
  // scheduleWeeklyReport();
  // scheduleMonthlyReport();

  console.log('📅 All cron jobs initialized successfully');
};
