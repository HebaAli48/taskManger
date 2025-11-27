import express from 'express';
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addManagerToProject,
  removeManagerFromProject,
  getProjectTasks,
  getProjectUsers
} from '../controllers/project.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), createProject);
router.get('/', protect, authorize('admin', 'manager'), getProjects);
router.get('/:id', protect, authorize('admin', 'manager'), getProject);
router.put('/:id', protect, authorize('admin'), updateProject);
router.delete('/:id', protect, authorize('admin'), deleteProject);

router.post('/:id/managers', protect, authorize('admin'), addManagerToProject);
router.delete('/:id/managers/:managerId', protect, authorize('admin'), removeManagerFromProject);

router.get('/:id/tasks', protect, authorize('admin', 'manager'), getProjectTasks);
router.get('/:id/users', protect, authorize('admin', 'manager'), getProjectUsers);

export default router;
