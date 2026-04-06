import JobCard from '../models/JobCard.js';
import JobPartUsage from '../models/JobPartUsage.js';
import SparePart from '../models/SparePart.js';
import Vehicle from '../models/Vehicle.js';
import Technician from '../models/Technician.js';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';

const ACTIVE_JOB_STATUSES = ['PENDING', 'IN_PROGRESS', 'WAITING_PARTS'];
const CLOSED_JOB_STATUSES = ['COMPLETED', 'CLOSED'];

const findTechnicianByName = async (technicianName) => {
  const parts = technicianName.trim().split(/\s+/);
  let query = {};
  if (parts.length >= 2) {
    query = { firstName: parts[0], lastName: parts.slice(1).join(' ') };
  } else {
    query = { firstName: parts[0] };
  }
  return Technician.findOne(query);
};

const ensureTechnicianAvailable = async (technicianId, currentJobCardId = null) => {
  const technician = await Technician.findById(technicianId);
  if (!technician || technician.isActive === false) {
    return { error: 'Technician not found', technician: null };
  }

  if (technician.status === 'ON_LEAVE') {
    return { error: 'Technician is on leave', technician: null };
  }

  const activeJobQuery = {
    technicianId,
    status: { $in: ACTIVE_JOB_STATUSES },
  };

  if (currentJobCardId) {
    activeJobQuery._id = { $ne: currentJobCardId };
  }

  const existingActiveJob = await JobCard.findOne(activeJobQuery).select('_id');
  if (existingActiveJob) {
    return { error: 'Technician is already assigned to another active job', technician: null };
  }

  return { technician };
};

const syncTechnicianState = async (technicianId, jobCardId, shouldBeBusy) => {
  if (!technicianId) return;

  const technician = await Technician.findById(technicianId);
  if (!technician) return;

  const otherActiveJobs = await JobCard.countDocuments({
    technicianId,
    status: { $in: ACTIVE_JOB_STATUSES },
    _id: { $ne: jobCardId },
  });

  if (shouldBeBusy) {
    technician.assignedJobs = otherActiveJobs + 1;
    technician.status = 'BUSY';
  } else if (otherActiveJobs > 0) {
    technician.assignedJobs = otherActiveJobs;
    technician.status = 'BUSY';
  } else {
    technician.assignedJobs = 0;
    if (technician.status !== 'ON_LEAVE') {
      technician.status = 'AVAILABLE';
    }
  }

  await technician.save();
};

// @desc    Create job card
// @route   POST /api/job-cards
// @access  Private/Admin, Service Advisor
export const createJobCard = async (req, res, next) => {
  try {
    const { bookingId, vehicleId, vehicleRegNumber, vehicleReg, technicianId, technicianName, notes, laborCost } = req.body;
    const regToUse = vehicleRegNumber || vehicleReg;
    let booking = null;

    let finalVehicleId = vehicleId;
    if (!finalVehicleId && bookingId) {
      booking = await (await import('../models/ServiceBooking.js')).default.findById(bookingId);
      if (!booking) return sendError(res, 'Booking not found', 404);
      finalVehicleId = booking.vehicleId;
    }

    if (!finalVehicleId && regToUse) {
      const v = await Vehicle.findOne({ registrationNumber: regToUse.toUpperCase() });
      if (!v) return sendError(res, `Vehicle with registration ${regToUse} not found`, 404);
      finalVehicleId = v._id;
    }

    // Handle technicianId - convert empty string to null/undefined
    let finalTechnicianId = technicianId && technicianId !== '' ? technicianId : null;
    
    if (!finalTechnicianId && technicianName) {
      const technician = await findTechnicianByName(technicianName);
      if (technician) finalTechnicianId = technician._id;
    }

    if (!finalVehicleId) {
      return sendError(res, 'Vehicle is required to create a job card', 400);
    }

    if (bookingId) {
      const existingJob = await JobCard.findOne({ bookingId });
      if (existingJob) {
        return sendError(res, 'A job card already exists for this booking', 400);
      }
    }

    if (finalTechnicianId) {
      const { error } = await ensureTechnicianAvailable(finalTechnicianId);
      if (error) return sendError(res, error, 400);
    }

    // If booking provided, try to set laborCost from booking estimatedCost
    let jobData = {
      bookingId,
      vehicleId: finalVehicleId,
      status: 'PENDING',
      notes,
    };

    // Only add technicianId if it's not null
    if (finalTechnicianId) {
      jobData.technicianId = finalTechnicianId;
    }

    if (bookingId) {
      if (!booking) {
        booking = await (await import('../models/ServiceBooking.js')).default.findById(bookingId);
      }
      if (booking && booking.estimatedCost !== undefined && booking.estimatedCost !== null) jobData.laborCost = booking.estimatedCost;
    } else if (laborCost !== undefined) {
      jobData.laborCost = Number(laborCost) || 0;
    }

    const jobCard = await JobCard.create(jobData);

    if (finalTechnicianId) {
      await syncTechnicianState(finalTechnicianId, jobCard._id, true);
    }

    sendSuccess(res, 'Job card created successfully', jobCard, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all job cards
// @route   GET /api/job-cards
// @access  Private
export const getJobCards = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, bookingId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (bookingId) query.bookingId = bookingId;

    const jobCards = await JobCard.find(query)
      .populate('bookingId')
      .populate('vehicleId', 'registrationNumber make model')
      .populate('technicianId', 'firstName lastName')
      .populate('partsUsed')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await JobCard.countDocuments(query);

    sendPaginatedResponse(res, 'Job cards fetched successfully', jobCards, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job card
// @route   GET /api/job-cards/:id
// @access  Private
export const getJobCard = async (req, res, next) => {
  try {
    const jobCard = await JobCard.findById(req.params.id)
      .populate('bookingId')
      .populate('vehicleId')
      .populate('technicianId', 'firstName lastName email')
      .populate({
        path: 'partsUsed',
        populate: { path: 'partId' },
      });

    if (!jobCard) {
      return sendError(res, 'Job card not found', 404);
    }

    sendSuccess(res, 'Job card fetched successfully', jobCard);
  } catch (error) {
    next(error);
  }
};

// @desc    Update job card
// @route   PUT /api/job-cards/:id
// @access  Private
export const updateJobCard = async (req, res, next) => {
  try {
    const { technicianId, status, laborCost, notes } = req.body;

    let jobCard = await JobCard.findById(req.params.id);

    if (!jobCard) {
      return sendError(res, 'Job card not found', 404);
    }

    const previousTechnicianId = jobCard.technicianId?.toString() || null;
    const previousStatus = jobCard.status;
    let nextTechnicianId = previousTechnicianId;

    // Handle technicianId - convert empty string to null
    if (technicianId !== undefined) {
      nextTechnicianId = technicianId && technicianId !== '' ? technicianId : null;
      if (nextTechnicianId && nextTechnicianId !== previousTechnicianId) {
        const { error } = await ensureTechnicianAvailable(nextTechnicianId, jobCard._id);
        if (error) return sendError(res, error, 400);
      }
      jobCard.technicianId = nextTechnicianId;
    }
    
    jobCard.status = status || jobCard.status;
    jobCard.laborCost = laborCost !== undefined ? laborCost : jobCard.laborCost;
    jobCard.notes = notes || jobCard.notes;

    if (status === 'CLOSED') {
      jobCard.completionDate = new Date();
    }

    await jobCard.save();

    const nextStatus = jobCard.status;
    const nextJobIsActive = ACTIVE_JOB_STATUSES.includes(nextStatus);
    const previousJobWasActive = ACTIVE_JOB_STATUSES.includes(previousStatus);

    if (previousTechnicianId && (previousTechnicianId !== nextTechnicianId || (previousJobWasActive && CLOSED_JOB_STATUSES.includes(nextStatus)))) {
      await syncTechnicianState(previousTechnicianId, jobCard._id, false);
    }

    if (nextTechnicianId && nextJobIsActive) {
      await syncTechnicianState(nextTechnicianId, jobCard._id, true);
    } else if (nextTechnicianId && CLOSED_JOB_STATUSES.includes(nextStatus)) {
      await syncTechnicianState(nextTechnicianId, jobCard._id, false);
    }

    // If status became COMPLETED, update related booking and auto-create invoice if none exists
    if (status === 'COMPLETED') {
      // mark linked booking as completed
      if (jobCard.bookingId) {
        const ServiceBooking = (await import('../models/ServiceBooking.js')).default;
        try { await ServiceBooking.findByIdAndUpdate(jobCard.bookingId, { status: 'COMPLETED' }); } catch (e) { /* ignore */ }
      }
      const Invoice = (await import('../models/Invoice.js')).default;
      const JobPartUsage = (await import('../models/JobPartUsage.js')).default;
      const existingInvoice = await Invoice.findOne({ jobCardId: jobCard._id });
      if (!existingInvoice) {
        const jobParts = await JobPartUsage.find({ jobCardId: jobCard._id });
        const partsTotalCost = jobParts.reduce((total, part) => total + (part.totalPrice || 0), 0);
        const labor = jobCard.laborCost || 0;
        const subtotal = labor + partsTotalCost;
        const taxRate = 0;
        const taxAmount = (subtotal * taxRate) / 100;
        const totalAmount = subtotal + taxAmount;

        // Derive customer and vehicle if missing
        let customerId = jobCard.customerId || undefined;
        let vehicleId = jobCard.vehicleId || undefined;
        if (!customerId && jobCard.bookingId) {
          const booking = await (await import('../models/ServiceBooking.js')).default.findById(jobCard.bookingId);
          if (booking && booking.customerId) customerId = booking.customerId;
        }
        if (!customerId && vehicleId) {
          const v = await Vehicle.findById(vehicleId);
          if (v && v.customerId) customerId = v.customerId;
        }

        await Invoice.create({
          jobCardId: jobCard._id,
          customerId,
          vehicleId,
          laborCost: labor,
          partsTotalCost,
          subtotal,
          taxRate,
          taxAmount,
          discount: 0,
          totalAmount,
          createdBy: req.userId,
        });
      }
    }

    sendSuccess(res, 'Job card updated successfully', jobCard);
  } catch (error) {
    next(error);
  }
};

// @desc    Add technician note
// @route   POST /api/job-cards/:id/add-note
// @access  Private/Technician
export const addTechnicianNote = async (req, res, next) => {
  try {
    const { note } = req.body;

    if (!note) {
      return sendError(res, 'Note is required', 400);
    }

    const jobCard = await JobCard.findById(req.params.id);

    if (!jobCard) {
      return sendError(res, 'Job card not found', 404);
    }

    jobCard.technicianNotes.push({
      note,
      addedBy: req.userId,
    });

    await jobCard.save();

    sendSuccess(res, 'Note added successfully', jobCard);
  } catch (error) {
    next(error);
  }
};

// @desc    Add parts to job card
// @route   POST /api/job-cards/:id/add-parts
// @access  Private
export const addPartsToJobCard = async (req, res, next) => {
  try {
    const { parts } = req.body; // Array of { partId, quantityUsed }

    if (!Array.isArray(parts) || parts.length === 0) {
      return sendError(res, 'Parts array is required', 400);
    }

    const jobCard = await JobCard.findById(req.params.id);

    if (!jobCard) {
      return sendError(res, 'Job card not found', 404);
    }

    for (const item of parts) {
      const sparePart = await SparePart.findById(item.partId);

      if (!sparePart) {
        return sendError(res, `Spare part ${item.partId} not found`, 404);
      }

      const jobPartUsage = await JobPartUsage.create({
        jobCardId: req.params.id,
        partId: item.partId,
        quantityUsed: item.quantityUsed,
        unitPrice: sparePart.unitPrice,
      });

      jobCard.partsUsed.push(jobPartUsage._id);

      // Update stock
      sparePart.quantity -= item.quantityUsed;
      await sparePart.save();
    }

    await jobCard.save();

    sendSuccess(res, 'Parts added successfully', jobCard);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete job card
// @route   DELETE /api/job-cards/:id
// @access  Private/Admin
export const deleteJobCard = async (req, res, next) => {
  try {
    const jobCard = await JobCard.findByIdAndDelete(req.params.id);

    if (!jobCard) {
      return sendError(res, 'Job card not found', 404);
    }

    // Delete associated part usages
    await JobPartUsage.deleteMany({ jobCardId: req.params.id });

    sendSuccess(res, 'Job card deleted successfully', jobCard);
  } catch (error) {
    next(error);
  }
};
