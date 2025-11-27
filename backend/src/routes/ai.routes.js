import express from 'express';
import { processAIRequest } from '../controllers/ai.controller.js';

const router = express.Router();

router.post('/process', processAIRequest);

export default router;
