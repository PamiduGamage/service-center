import express from 'express';
import {
  createCustomer,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
  getCustomerVehicles,
} from '../controllers/customerController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, advisorOnly, staffOnly, customerOnly } from '../middleware/rbac.js';
import { validateCustomer, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

router.get('/me/vehicles', customerOnly, getCustomerVehicles);

// CRUD routes
router.post('/', staffOnly, validateCustomer, handleValidationErrors, createCustomer);
router.get('/', getCustomers);
router.get('/search', searchCustomers);
router.get('/:id', getCustomer);
router.put('/:id', staffOnly, validateCustomer, handleValidationErrors, updateCustomer);
router.delete('/:id', adminOnly, deleteCustomer);

export default router;
