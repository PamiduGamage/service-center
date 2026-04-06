import Invoice from '../models/Invoice.js';
import JobCard from '../models/JobCard.js';
import JobPartUsage from '../models/JobPartUsage.js';
import SparePart from '../models/SparePart.js';
import Vehicle from '../models/Vehicle.js';
import Customer from '../models/Customer.js';
import nodemailer from 'nodemailer';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';

// @desc    Create invoice
// @route   POST /api/invoices
// @access  Private/Admin, Service Advisor
export const createInvoice = async (req, res, next) => {
  try {
    let { jobCardId, bookingId, customerId: suppliedCustomerId, vehicleId: suppliedVehicleId, taxRate, discount, dueDate, notes, parts } = req.body;

    // If bookingId provided but no jobCardId, try to resolve or create a JobCard
    if (!jobCardId && bookingId) {
      const JobCardModel = (await import('../models/JobCard.js')).default;
      // try to find existing job card for booking
      const existing = await JobCardModel.findOne({ bookingId });
      if (existing) {
        jobCardId = existing._id;
      } else {
        // load booking to derive vehicle/customer and estimated labor
        const ServiceBooking = (await import('../models/ServiceBooking.js')).default;
        const booking = await ServiceBooking.findById(bookingId).populate('vehicleId').populate('customerId');
        if (!booking) return sendError(res, 'Booking not found', 404);

        const laborFromBooking = booking.estimatedCost !== undefined && booking.estimatedCost !== null ? Number(booking.estimatedCost) : 0;
        const vehicleRef = booking.vehicleId?._id || booking.vehicleId || undefined;
        const customerRef = booking.customerId?._id || booking.customerId || undefined;

        // create a minimal JobCard to link the invoice
        const JobCard = JobCardModel;
        const newJob = await JobCard.create({
          bookingId,
          vehicleId: vehicleRef,
          customerId: customerRef,
          notes: 'Auto-created job card for invoice from booking',
          laborCost: laborFromBooking,
          status: 'COMPLETED',
        });
        jobCardId = newJob._id;
      }
    }

    // Get job card details
    const jobCard = await JobCard.findById(jobCardId);

    if (!jobCard) {
      return sendError(res, 'Job card not found', 404);
    }

    let partsTotalCost = 0;
    // If client provided parts array, create JobPartUsage entries and deduct stock
    if (Array.isArray(parts) && parts.length > 0) {
      for (const item of parts) {
        const { partId, quantityUsed } = item;
        const spare = await SparePart.findById(partId);
        if (!spare) return sendError(res, `Spare part ${partId} not found`, 404);
        const unitPrice = spare.unitPrice || 0;
        const qty = Number(quantityUsed) || 0;
        const jpu = await JobPartUsage.create({ jobCardId, partId, quantityUsed: qty, unitPrice });
        partsTotalCost += jpu.totalPrice || qty * unitPrice;

        // decrement stock safely
        spare.quantity = Math.max(0, (spare.quantity || 0) - qty);
        await spare.save();
      }
    } else {
      const jobParts = await JobPartUsage.find({ jobCardId });
      partsTotalCost = jobParts.reduce((total, part) => total + (part.totalPrice || 0), 0);
    }

    // Calculate totals
    const laborCost = jobCard.laborCost || 0;
    const subtotal = laborCost + partsTotalCost;
    const taxAmount = (subtotal * (taxRate || 0)) / 100;
    const totalAmount = subtotal + taxAmount - (discount || 0);

    // Derive customerId and vehicleId if not supplied
    let customerId = suppliedCustomerId;
    let vehicleId = suppliedVehicleId;

    if (!vehicleId && jobCard.vehicleId) vehicleId = jobCard.vehicleId;
    if (!customerId) {
      // try from jobCard.customerId
      if (jobCard.customerId) customerId = jobCard.customerId;
      else if (vehicleId) {
        const v = await Vehicle.findById(vehicleId);
        if (v && v.customerId) customerId = v.customerId;
      }
    }

    const invoice = await Invoice.create({
      jobCardId,
      customerId,
      vehicleId,
      laborCost,
      partsTotalCost,
      subtotal,
      taxRate: taxRate || 0,
      taxAmount,
      discount: discount || 0,
      totalAmount,
      dueDate,
      notes,
      createdBy: req.userId,
    });

    sendSuccess(res, 'Invoice created successfully', invoice, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private
export const getInvoices = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { paymentStatus, customerId, jobCardId } = req.query;

    let query = {};
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (customerId) query.customerId = customerId;
    if (jobCardId) query.jobCardId = jobCardId;

    const invoices = await Invoice.find(query)
      .populate('customerId', 'firstName lastName email')
      .populate('vehicleId', 'registrationNumber make model')
      .populate('jobCardId', 'jobCardNumber')
      .skip(skip)
      .limit(limit)
      .sort({ invoiceDate: -1 });

    const total = await Invoice.countDocuments(query);

    sendPaginatedResponse(res, 'Invoices fetched successfully', invoices, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customerId')
      .populate('vehicleId')
      .populate('jobCardId')
      .populate('createdBy', 'firstName lastName');

    if (!invoice) {
      return sendError(res, 'Invoice not found', 404);
    }

    sendSuccess(res, 'Invoice fetched successfully', invoice);
  } catch (error) {
    next(error);
  }
};

// @desc    Update invoice
// @route   PUT /api/invoices/:id
// @access  Private/Admin
export const updateInvoice = async (req, res, next) => {
  try {
    const { taxRate, discount, dueDate, notes, paymentStatus } = req.body;

    let invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return sendError(res, 'Invoice not found', 404);
    }

    if (taxRate !== undefined) {
      invoice.taxRate = taxRate;
      invoice.taxAmount = (invoice.subtotal * taxRate) / 100;
    }

    if (discount !== undefined) {
      invoice.discount = discount;
    }

    // Recalculate total
    invoice.totalAmount = invoice.subtotal + invoice.taxAmount - (invoice.discount || 0);

    invoice.dueDate = dueDate || invoice.dueDate;
    invoice.notes = notes || invoice.notes;
    invoice.paymentStatus = paymentStatus || invoice.paymentStatus;

    await invoice.save();

    sendSuccess(res, 'Invoice updated successfully', invoice);
  } catch (error) {
    next(error);
  }
};

// @desc    Update payment status
// @route   PUT /api/invoices/:id/update-payment
// @access  Private
export const updatePaymentStatus = async (req, res, next) => {
  try {
    const { paymentStatus } = req.body;

    if (!paymentStatus) {
      return sendError(res, 'Payment status is required', 400);
    }

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return sendError(res, 'Invoice not found', 404);
    }

    invoice.paymentStatus = paymentStatus;
    await invoice.save();

    sendSuccess(res, 'Payment status updated successfully', invoice);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private/Admin
export const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);

    if (!invoice) {
      return sendError(res, 'Invoice not found', 404);
    }

    sendSuccess(res, 'Invoice deleted successfully', invoice);
  } catch (error) {
    next(error);
  }
};

// @desc    Finalize (issue) invoice
// @route   PUT /api/invoices/:id/finalize
// @access  Private/Staff
export const finalizeInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return sendError(res, 'Invoice not found', 404);
    invoice.finalized = true;
    await invoice.save();
    sendSuccess(res, 'Invoice finalized', invoice);
  } catch (error) {
    next(error);
  }
};

// @desc    Send invoice to customer via email (uses SMTP if configured, otherwise simulates)
// @route   POST /api/invoices/:id/send
// @access  Private/Staff
export const sendInvoice = async (req, res, next) => {
  try {
    const { email: overrideEmail, message } = req.body;
    const invoice = await Invoice.findById(req.params.id).populate('customerId');
    if (!invoice) return sendError(res, 'Invoice not found', 404);

    const toEmail = overrideEmail || invoice.customerId?.email;
    if (!toEmail) return sendError(res, 'No recipient email found. Provide `email` in request body.', 400);

    const html = `<h1>Invoice ${invoice.invoiceNumber}</h1>
      <p>Total: ${invoice.totalAmount}</p>
      <p>Thank you for your business.</p>`;

    // If SMTP configured, attempt to send
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: toEmail,
        subject: `Invoice ${invoice.invoiceNumber}`,
        text: message || `Please find your invoice ${invoice.invoiceNumber} attached.`,
        html,
      });

      sendSuccess(res, 'Invoice sent via email', { to: toEmail });
    } else {
      // Simulate send when no SMTP configured
      // Log to server for auditing
      console.info(`Simulated send invoice ${invoice._id} to ${toEmail}`);
      sendSuccess(res, 'Invoice send simulated (no SMTP configured)', { to: toEmail });
    }
  } catch (error) {
    next(error);
  }
};
