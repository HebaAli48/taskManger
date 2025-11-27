import express from 'express';
import { getAuditLogs, getDashboardStats } from '../controllers/admin.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);
router.get('/dashboard-stats', protect, authorize('admin', 'manager'), getDashboardStats);

export default router;
