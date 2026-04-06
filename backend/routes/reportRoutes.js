import express from 'express';
import {
  getDailyRevenue,
  getMonthlyRevenue,
  getInventorySummary,
  getCompletedJobs,
  getRevenueByService,
  getTopSpareParts,
} from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, staffOnly } from '../middleware/rbac.js';

const router = express.Router();

// Protect all routes
router.use(protect);
router.use(adminOnly);

// Report routes
router.get('/daily-revenue', getDailyRevenue);
router.get('/monthly-revenue', getMonthlyRevenue);
router.get('/inventory-summary', getInventorySummary);
router.get('/completed-jobs', getCompletedJobs);
router.get('/revenue-by-service', getRevenueByService);
router.get('/top-spare-parts', getTopSpareParts);

export default router;
