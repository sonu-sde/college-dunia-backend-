const express = require('express');
const healthController = require('../controllers/health.controller');

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Health check endpoint - returns server and database status
 * @access  Public
 */
router.get('/', healthController.getHealth);

/**
 * @route   GET /api/health/ping
 * @desc    Simple ping endpoint for uptime monitoring
 * @access  Public
 */
router.get('/ping', healthController.ping);

module.exports = router;
