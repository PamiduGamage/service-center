import Technician from '../models/Technician.js';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';

// @desc    Create technician
// @route   POST /api/technicians
// @access  Private/Admin
export const createTechnician = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, specialty, experience, certifications, status } = req.body;

    // Check if technician already exists
    const existingTechnician = await Technician.findOne({ email });
    if (existingTechnician) {
      return sendError(res, 'Technician with this email already exists', 400);
    }

    const technician = await Technician.create({
      firstName,
      lastName,
      email,
      phone,
      specialty,
      experience,
      certifications: certifications || [],
      status: status || 'AVAILABLE',
    });

    sendSuccess(res, 'Technician created successfully', technician, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all technicians
// @route   GET /api/technicians
// @access  Private
export const getTechnicians = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    const { specialty, status, activeOnly } = req.query;

    let query = {};

    if (activeOnly === 'true') {
      query.isActive = { $ne: false };
    }

    if (specialty) {
      query.specialty = specialty;
    }

    if (status) {
      query.status = status;
    }

    const technicians = await Technician.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ firstName: 1 });

    const total = await Technician.countDocuments(query);

    sendPaginatedResponse(res, 'Technicians fetched successfully', technicians, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single technician
// @route   GET /api/technicians/:id
// @access  Private
export const getTechnician = async (req, res, next) => {
  try {
    const technician = await Technician.findById(req.params.id);

    if (!technician) {
      return sendError(res, 'Technician not found', 404);
    }

    sendSuccess(res, 'Technician fetched successfully', technician);
  } catch (error) {
    next(error);
  }
};

// @desc    Update technician
// @route   PUT /api/technicians/:id
// @access  Private/Admin
export const updateTechnician = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, specialty, experience, certifications, status, isActive } = req.body;

    const technician = await Technician.findById(req.params.id);

    if (!technician) {
      return sendError(res, 'Technician not found', 404);
    }

    // Check if email is being changed and if new email already exists
    if (email && email !== technician.email) {
      const existingTechnician = await Technician.findOne({ email });
      if (existingTechnician) {
        return sendError(res, 'Technician with this email already exists', 400);
      }
    }

    technician.firstName = firstName || technician.firstName;
    technician.lastName = lastName || technician.lastName;
    technician.email = email || technician.email;
    technician.phone = phone || technician.phone;
    technician.specialty = specialty || technician.specialty;
    technician.experience = experience !== undefined ? experience : technician.experience;
    technician.certifications = certifications || technician.certifications;
    technician.status = status || technician.status;
    technician.isActive = isActive !== undefined ? isActive : technician.isActive;

    await technician.save();

    sendSuccess(res, 'Technician updated successfully', technician);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete technician (soft delete)
// @route   DELETE /api/technicians/:id
// @access  Private/Admin
export const deleteTechnician = async (req, res, next) => {
  try {
    const technician = await Technician.findById(req.params.id);

    if (!technician) {
      return sendError(res, 'Technician not found', 404);
    }

    technician.isActive = false;
    await technician.save();

    sendSuccess(res, 'Technician deleted successfully', { id: technician._id });
  } catch (error) {
    next(error);
  }
};

// @desc    Update technician status
// @route   PATCH /api/technicians/:id/status
// @access  Private
export const updateTechnicianStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['AVAILABLE', 'BUSY', 'ON_LEAVE'].includes(status)) {
      return sendError(res, 'Invalid status', 400);
    }

    const technician = await Technician.findById(req.params.id);

    if (!technician) {
      return sendError(res, 'Technician not found', 404);
    }

    technician.status = status;
    await technician.save();

    sendSuccess(res, 'Technician status updated successfully', technician);
  } catch (error) {
    next(error);
  }
};

// @desc    Get available technicians
// @route   GET /api/technicians/available
// @access  Private
export const getAvailableTechnicians = async (req, res, next) => {
  try {
    const { specialty } = req.query;

    let query = {
      isActive: { $ne: false },
      $or: [
        { status: 'AVAILABLE' },
        { status: 'active' },
        { status: 'Active' },
        { status: { $exists: false } },
        { status: null },
      ],
    };

    if (specialty) {
      query.specialty = specialty;
    }

    const technicians = await Technician.find(query).sort({ assignedJobs: 1, firstName: 1 });

    sendSuccess(res, 'Available technicians fetched successfully', technicians);
  } catch (error) {
    next(error);
  }
};
