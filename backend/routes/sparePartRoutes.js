import express from 'express';
import {
  createSparePart,
  getSpareParts,
  getSparePart,
  updateSparePart,
  updateStock,
  getLowStockItems,
  searchSpareParts,
  deleteSparePart,
} from '../controllers/sparePartController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, staffOnly } from '../middleware/rbac.js';
import { validateSparePart, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// CRUD routes
router.post('/', adminOnly, validateSparePart, handleValidationErrors, createSparePart);
router.get('/', getSpareParts);
router.get('/low-stock/list', getLowStockItems);
router.get('/search', searchSpareParts);
router.get('/:id', getSparePart);
router.put('/:id', adminOnly, updateSparePart);
router.put('/:id/update-stock', adminOnly, updateStock);
router.delete('/:id', adminOnly, deleteSparePart);

export default router;
