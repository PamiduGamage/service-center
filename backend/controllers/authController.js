import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Customer from '../models/Customer.js';
import { generateToken } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/responseHandler.js';

// @desc    Register user (customers public, staff via admin token)
// @route   POST /api/auth/register
// @access  Public (customers); admin-only for staff roles
export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, password, role } = req.body;
    const requestedRole = role ? role.toUpperCase() : 'CUSTOMER';
    const publicRoles = ['ADMIN', 'SERVICE_ADVISOR', 'TECHNICIAN', 'CUSTOMER'];
    if (!publicRoles.includes(requestedRole)) {
      return sendError(res, 'Invalid role provided', 400);
    }

    const incomingToken = req.headers.authorization?.split(' ')[1];
    let requesterRole = null;
    if (incomingToken) {
      try {
        const decoded = jwt.verify(incomingToken, process.env.JWT_SECRET);
        requesterRole = decoded.role;
      } catch {
        requesterRole = null;
      }
    }

    let finalRole = 'CUSTOMER';
    if (requestedRole !== 'CUSTOMER') {
      if (requesterRole !== 'ADMIN') {
        return sendError(res, 'Only administrators can register staff members', 403);
      }
      finalRole = requestedRole;
    }

    // Check if user already exists
    let user = await User.findOne({ $or: [{ email }, { phone }] });
    if (user) {
      return sendError(res, 'User already exists with this email or phone', 400);
    }

    // Create user
    user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      role: finalRole,
    });

    // Generate token
    const token = generateToken(user._id, user.role);

    user.password = undefined;
    if (user.role === 'CUSTOMER') {
      await Customer.findOneAndUpdate(
        { userId: user._id },
        {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          userId: user._id,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    sendSuccess(res, 'User registered successfully', { user, token }, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Email and password are required', 400);
    }

    // Find user and select password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return sendError(res, 'Invalid credentials', 401);
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid credentials', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return sendError(res, 'User account is inactive', 403);
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    user.password = undefined;
    sendSuccess(res, 'Login successful', { user, token });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }
    sendSuccess(res, 'User fetched successfully', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/me
// @access  Private
export const updateMe = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    if (email && email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id.toString() !== user._id.toString()) {
        return sendError(res, 'Email is already in use', 400);
      }
    }

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    user.phone = phone || user.phone;

    const updatedUser = await user.save();
    updatedUser.password = undefined;

    if (updatedUser.role === 'CUSTOMER') {
      await Customer.findOneAndUpdate(
        { userId: updatedUser._id },
        {
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          phone: updatedUser.phone,
        }
      );
    }

    sendSuccess(res, 'Profile updated successfully', updatedUser);
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return sendError(res, 'Current and new password are required', 400);
    }

    const user = await User.findById(req.userId).select('+password');

    // Verify current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect', 401);
    }

    // Update password
    user.password = newPassword;
    await user.save();

    sendSuccess(res, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};
