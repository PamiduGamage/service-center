import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/responseHandler.js';

// @desc    Get users (optionally filter by role)
// @route   GET /api/users
// @access  Private (staff)
export const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = {};
    if (role) query.role = role.toUpperCase();

    const users = await User.find(query).select('-password').sort({ firstName: 1 });
    sendSuccess(res, 'Users fetched successfully', users);
  } catch (error) {
    next(error);
  }
};
