import express from 'express';
import {
  createJobCard,
  getJobCards,
  getJobCard,
  updateJobCard,
  addTechnicianNote,
  addPartsToJobCard,
  deleteJobCard,
} from '../controllers/jobCardController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly, staffOnly, technicianOnly } from '../middleware/rbac.js';
import { validateJobCard, validateJobCardCreate, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// CRUD routes
router.post('/', staffOnly, validateJobCardCreate, handleValidationErrors, createJobCard);
router.get('/', getJobCards);
router.get('/:id', getJobCard);
router.put('/:id', staffOnly, updateJobCard);
router.post('/:id/add-note', technicianOnly, addTechnicianNote);
router.post('/:id/add-parts', staffOnly, addPartsToJobCard);
router.delete('/:id', adminOnly, deleteJobCard);

export default router;
