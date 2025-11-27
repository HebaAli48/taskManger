import { processWithAI } from '../services/ai.service.js';

export const processAIRequest = async (req, res) => {
  try {
    const { input } = req.body;

    if (!input || typeof input !== 'string') {
      return res.status(400).json({
        message: 'Invalid input. Please provide a valid text input.'
      });
    }

    const result = await processWithAI(input);

    res.json({
      success: true,
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error processing AI request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process your request',
      error: error.message
    });
  }
};
