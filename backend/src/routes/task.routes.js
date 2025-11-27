import express from 'express';
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  updateTaskStatus,
  updateChecklistItem,
  deleteTask,
  getTaskSuggestions
} from '../controllers/task.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'manager'), upload.array('files', 10), createTask);
router.get('/', protect, getTasks);
router.get('/suggestions', protect, getTaskSuggestions);
router.get('/:id', protect, getTask);
router.put('/:id', protect, authorize('admin', 'manager'), updateTask);
router.patch('/:id/status', protect, updateTaskStatus);
router.patch('/:id/checklist/:itemId', protect, updateChecklistItem);
router.delete('/:id', protect, authorize('admin', 'manager'), deleteTask);

export default router;
