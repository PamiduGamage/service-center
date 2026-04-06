import express from 'express';
import {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice,
  updatePaymentStatus,
  deleteInvoice,
  finalizeInvoice,
  sendInvoice,
} from '../controllers/invoiceController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, staffOnly } from '../middleware/rbac.js';
import { validateInvoice, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// CRUD routes
router.post('/', staffOnly, validateInvoice, handleValidationErrors, createInvoice);
router.get('/', getInvoices);
router.get('/:id', getInvoice);
router.put('/:id', adminOnly, updateInvoice);
router.put('/:id/update-payment', staffOnly, updatePaymentStatus);
router.put('/:id/finalize', staffOnly, finalizeInvoice);
router.post('/:id/send', staffOnly, sendInvoice);
router.delete('/:id', adminOnly, deleteInvoice);

export default router;
