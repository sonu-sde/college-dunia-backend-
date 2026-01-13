const express = require('express');

// Import route modules
const healthRoutes = require('./health.routes');

const router = express.Router();

/**
 * API Routes Aggregator
 * Mount all route modules here
 */

// Health check routes
router.use('/health', healthRoutes);

// Add more routes as your application grows:
// router.use('/auth', authRoutes);
// router.use('/users', userRoutes);
// router.use('/products', productRoutes);

module.exports = router;
