import express from 'express';
import { register, login, getMe, setPassword } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/set-password', protect, setPassword);

export default router;
