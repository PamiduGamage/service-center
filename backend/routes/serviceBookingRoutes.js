import express from 'express';
import {
  createServiceBooking,
  getServiceBookings,
  getServiceBooking,
  getServiceBookingByNumber,
  updateServiceBooking,
  cancelServiceBooking,
  deleteServiceBooking,
  createCustomerBooking,
  getCustomerBookings,
} from '../controllers/serviceBookingController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, advisorOnly, staffOnly, customerOnly } from '../middleware/rbac.js';
import { validateServiceBooking, validateServiceBookingUpdate, validateCustomerBooking, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// CRUD routes
router.post('/', staffOnly, validateServiceBooking, handleValidationErrors, createServiceBooking);
router.post('/customer', customerOnly, validateCustomerBooking, handleValidationErrors, createCustomerBooking);
router.get('/customer', customerOnly, getCustomerBookings);
router.get('/number/:bookingNumber', getServiceBookingByNumber);
router.get('/', getServiceBookings);
router.get('/:id', getServiceBooking);
router.put('/:id', staffOnly, validateServiceBookingUpdate, handleValidationErrors, updateServiceBooking);
router.put('/:id/cancel', cancelServiceBooking);
router.delete('/:id', adminOnly, deleteServiceBooking);

export default router;
