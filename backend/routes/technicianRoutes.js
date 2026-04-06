import express from 'express';
import {
  createTechnician,
  getTechnicians,
  getTechnician,
  updateTechnician,
  deleteTechnician,
  updateTechnicianStatus,
  getAvailableTechnicians,
} from '../controllers/technicianController.js';
import { protect } from '../middleware/auth.js';
import { staffOnly } from '../middleware/rbac.js';
import { validateTechnician, handleValidationErrors } from '../utils/validators.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// CRUD routes
router.post('/', staffOnly, validateTechnician, handleValidationErrors, createTechnician);
router.get('/', getTechnicians);
router.get('/available', getAvailableTechnicians);
router.get('/:id', getTechnician);
router.put('/:id', staffOnly, validateTechnician, handleValidationErrors, updateTechnician);
router.patch('/:id/status', staffOnly, updateTechnicianStatus);
router.delete('/:id', staffOnly, deleteTechnician);

export default router;
