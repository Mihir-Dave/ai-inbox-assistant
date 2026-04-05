const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const protect = require('../middleware/authMiddleware');

// protect runs first (checks token), then generateEmail runs
router.post('/generate-email', protect, aiController.generateEmail);

module.exports = router;