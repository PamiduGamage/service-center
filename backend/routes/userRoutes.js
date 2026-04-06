import express from 'express';
import { getUsers } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { staffOnly } from '../middleware/rbac.js';

const router = express.Router();

// List users (filtered by role)
router.get('/', protect, staffOnly, getUsers);

export default router;
