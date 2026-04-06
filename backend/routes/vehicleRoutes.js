import express from 'express';
import {
  createVehicle,
  getVehicles,
  getVehicle,
  getVehiclesByCustomer,
  updateVehicle,
  deleteVehicle,
} from '../controllers/vehicleController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, staffOnly } from '../middleware/rbac.js';
import { validateVehicle, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// CRUD routes
router.post('/', staffOnly, validateVehicle, handleValidationErrors, createVehicle);
router.get('/', getVehicles);
router.get('/customer/:customerId', getVehiclesByCustomer);
router.get('/:id', getVehicle);
router.put('/:id', staffOnly, updateVehicle);
router.delete('/:id', adminOnly, deleteVehicle);

export default router;
