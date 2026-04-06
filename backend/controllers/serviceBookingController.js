import ServiceBooking from '../models/ServiceBooking.js';
import Customer from '../models/Customer.js';
import Vehicle from '../models/Vehicle.js';
import User from '../models/User.js';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';
import { sendEmail } from '../utils/emailService.js';

const formatDateForEmail = (value) => {
  if (!value) return 'TBD';
  return new Date(value).toLocaleString('en-US', { hour12: true });
};

const bookingVehicleLabel = (vehicle) => {
  if (!vehicle) return 'your vehicle';
  const makeModel = [vehicle.make, vehicle.model].filter(Boolean).join(' ');
  return `${makeModel || 'Vehicle'} (${vehicle.registrationNumber || 'N/A'})`;
};

const sendBookingNotification = async ({ booking, subject, intro }) => {
  try {
    await booking.populate('customerId', 'firstName lastName email');
    await booking.populate('vehicleId', 'registrationNumber make model year');
    const customer = booking.customerId;
    if (!customer?.email) return;

    const vehicleLabel = bookingVehicleLabel(booking.vehicleId);
    const bookingDate = formatDateForEmail(booking.bookingDate);
    const text = `Hi ${customer.firstName || 'Customer'},\n${intro}\n\nBooking Number: ${booking.bookingNumber}\nService: ${booking.serviceType}\nDate: ${bookingDate}\nVehicle: ${vehicleLabel}\nStatus: ${booking.status}\n\nThank you,\nPrime AutoCare Pvt Ltd.`;
    const html = `
      <p>Hi ${customer.firstName || 'there'},</p>
      <p>${intro}</p>
      <ul>
        <li><strong>Booking Number:</strong> ${booking.bookingNumber}</li>
        <li><strong>Service:</strong> ${booking.serviceType}</li>
        <li><strong>Date:</strong> ${bookingDate}</li>
        <li><strong>Vehicle:</strong> ${vehicleLabel}</li>
        <li><strong>Status:</strong> ${booking.status}</li>
      </ul>
      <p>Thank you,<br/>Prime AutoCare Pvt Ltd.</p>
    `;

    await sendEmail({ to: customer.email, subject, text, html });
  } catch (error) {
    console.warn('Booking email failed:', error?.message || error);
  }
};

const notifyCustomerBookingCreated = async (booking) => {
  await sendBookingNotification({
    booking,
    subject: `Booking ${booking.bookingNumber} is pending confirmation`,
    intro: 'We received your service request and are working to confirm it. Expect an update once it is accepted.',
  });
};

const notifyCustomerBookingStatus = async (booking) => {
  const statusLabel = booking.status ? `${booking.status.charAt(0)}${booking.status.slice(1).toLowerCase()}` : 'Updated';
  const subjects = {
    CONFIRMED: `Booking ${booking.bookingNumber} is confirmed`,
    CANCELLED: `Booking ${booking.bookingNumber} was cancelled`,
    COMPLETED: `Booking ${booking.bookingNumber} marked as completed`,
  };
  const intros = {
    CONFIRMED: 'Great news! Your booking has been accepted and confirmed – we look forward to seeing you.',
    CANCELLED: 'Your booking has been cancelled. Please reach out if you would like to reschedule.',
    COMPLETED: 'Your service has been completed. Thank you for trusting us with your vehicle.',
  };

  if (!subjects[booking.status]) return;

  await sendBookingNotification({
    booking,
    subject: subjects[booking.status],
    intro: intros[booking.status],
  });
};

const ensureCustomerProfile = async (userId) => {
  let customer = await Customer.findOne({ userId });
  if (!customer) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('Authenticated user not found');
    }
    customer = await Customer.create({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      userId: user._id,
    });
  }
  return customer;
};

// @desc    Create service booking
// @route   POST /api/service-bookings
// @access  Private (staff)
export const createServiceBooking = async (req, res, next) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, 'bookingNumber')) {
      return sendError(res, 'bookingNumber must not be provided by client', 400);
    }

    const { customerId, vehicleId, bookingDate, serviceType, description, mileage, advisorId, estimatedCost } = req.body;

    const booking = await ServiceBooking.create({
      customerId,
      vehicleId,
      bookingDate,
      serviceType,
      description,
      mileage,
      estimatedCost: estimatedCost !== undefined ? Number(estimatedCost) : undefined,
      advisorId: advisorId || req.userId,
    });

    await notifyCustomerBookingCreated(booking);

    sendSuccess(res, 'Service booking created successfully', booking, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all service bookings
// @route   GET /api/service-bookings
// @access  Private
export const getServiceBookings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const query = status ? { status } : {};

    const bookings = await ServiceBooking.find(query)
      .populate('customerId', 'firstName lastName email')
      .populate('vehicleId', 'registrationNumber make model')
      .populate('advisorId', 'firstName lastName')
      .skip(skip)
      .limit(limit)
      .sort({ bookingDate: -1 });

    const total = await ServiceBooking.countDocuments(query);

    sendPaginatedResponse(res, 'Service bookings fetched successfully', bookings, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service booking
// @route   GET /api/service-bookings/:id
// @access  Private
export const getServiceBooking = async (req, res, next) => {
  try {
    const booking = await ServiceBooking.findById(req.params.id)
      .populate('customerId', 'firstName lastName email phone')
      .populate('vehicleId', 'registrationNumber make model year')
      .populate('advisorId', 'firstName lastName email');

    if (!booking) {
      return sendError(res, 'Service booking not found', 404);
    }

    sendSuccess(res, 'Service booking fetched successfully', booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Get service booking by booking number
// @route   GET /api/service-bookings/number/:bookingNumber
// @access  Private
export const getServiceBookingByNumber = async (req, res, next) => {
  try {
    const booking = await ServiceBooking.findOne({ bookingNumber: req.params.bookingNumber })
      .populate('customerId', 'firstName lastName email phone')
      .populate('vehicleId', 'registrationNumber make model year')
      .populate('advisorId', 'firstName lastName email');

    if (!booking) return sendError(res, 'Service booking not found', 404);

    sendSuccess(res, 'Service booking fetched successfully', booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Update service booking
// @route   PUT /api/service-bookings/:id
// @access  Private
export const updateServiceBooking = async (req, res, next) => {
  try {
    const { bookingDate, serviceType, description, mileage, status, advisorId, estimatedCost } = req.body;

    let booking = await ServiceBooking.findById(req.params.id);

    if (!booking) {
      booking = await ServiceBooking.findOne({ bookingNumber: req.params.id });
    }

    if (!booking) {
      return sendError(res, 'Service booking not found', 404);
    }

    const previousStatus = booking.status;

    booking.bookingDate = bookingDate || booking.bookingDate;
    booking.serviceType = serviceType || booking.serviceType;
    booking.description = description || booking.description;
    booking.mileage = mileage || booking.mileage;
    if (status) booking.status = status;
    if (estimatedCost !== undefined) booking.estimatedCost = Number(estimatedCost);
    booking.advisorId = advisorId || booking.advisorId;

    if (!booking.bookingNumber) {
      const Model = ServiceBooking;
      const gen = () => `W${Math.floor(Math.random() * 900 + 100)}`;
      let attempts = 0;
      let candidate = gen();
      while (attempts < 1000) {
        const exists = await Model.findOne({ bookingNumber: candidate });
        if (!exists) break;
        candidate = gen();
        attempts += 1;
      }
      booking.bookingNumber = candidate;
    }

    await booking.save();

    if (status && status !== previousStatus && ['CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      await notifyCustomerBookingStatus(booking);
    }

    sendSuccess(res, 'Service booking updated successfully', booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel service booking
// @route   PUT /api/service-bookings/:id/cancel
// @access  Private
export const cancelServiceBooking = async (req, res, next) => {
  try {
    const { cancelReason } = req.body;

    let booking = await ServiceBooking.findById(req.params.id);

    if (!booking) {
      return sendError(res, 'Service booking not found', 404);
    }

    if (booking.status === 'COMPLETED' || booking.status === 'CANCELLED') {
      return sendError(res, `Cannot cancel a ${booking.status.toLowerCase()} booking`, 400);
    }

    booking.status = 'CANCELLED';
    booking.cancelReason = cancelReason || 'Customer requested cancellation';
    booking.cancelledBy = req.userId;
    booking.cancelledAt = new Date();

    await booking.save();

    await notifyCustomerBookingStatus(booking);

    sendSuccess(res, 'Service booking cancelled successfully', booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete service booking
// @route   DELETE /api/service-bookings/:id
// @access  Private/Admin
export const deleteServiceBooking = async (req, res, next) => {
  try {
    const booking = await ServiceBooking.findByIdAndDelete(req.params.id);

    if (!booking) {
      return sendError(res, 'Service booking not found', 404);
    }

    sendSuccess(res, 'Service booking deleted successfully', booking);
  } catch (error) {
    next(error);
  }
};

// @desc    Create booking from customer portal
// @route   POST /api/service-bookings/customer
// @access  Private/Customer
export const createCustomerBooking = async (req, res, next) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, 'bookingNumber')) {
      return sendError(res, 'bookingNumber must not be provided by client', 400);
    }

    const { bookingDate, serviceType, description, mileage, vehicle } = req.body;

    if (!vehicle) {
      return sendError(res, 'Vehicle information is required for online bookings', 400);
    }

    const customer = await ensureCustomerProfile(req.userId);

    const registrationNumber = vehicle?.registrationNumber?.trim().toUpperCase();
    if (!registrationNumber) return sendError(res, 'Vehicle registration number is required', 400);

    let vehicleRecord = await Vehicle.findOne({ registrationNumber });
    if (!vehicleRecord) {
      const vehiclePayload = {
        customerId: customer._id,
        registrationNumber,
        make: vehicle.make,
        model: vehicle.model,
        year: Number(vehicle.year),
        color: vehicle.color,
        fuelType: vehicle.fuelType,
      };
      if (vehicle.mileage !== undefined && vehicle.mileage !== '') {
        vehiclePayload.mileage = Number(vehicle.mileage);
      }
      vehicleRecord = await Vehicle.create(vehiclePayload);
    } else if (!vehicleRecord.customerId.equals(customer._id)) {
      return sendError(res, 'This vehicle is registered to another customer', 400);
    }

    const booking = await ServiceBooking.create({
      customerId: customer._id,
      vehicleId: vehicleRecord._id,
      bookingDate,
      serviceType,
      description,
      mileage,
    });

    await notifyCustomerBookingCreated(booking);

    sendSuccess(res, 'Booking request submitted successfully', booking, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings for authenticated customer
// @route   GET /api/service-bookings/customer
// @access  Private/Customer
export const getCustomerBookings = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ userId: req.userId });
    if (!customer) {
      return sendError(res, 'Customer profile not found', 404);
    }

    const bookings = await ServiceBooking.find({ customerId: customer._id })
      .populate('vehicleId', 'registrationNumber make model year')
      .sort({ bookingDate: -1 });

    sendSuccess(res, 'Customer bookings fetched successfully', bookings);
  } catch (error) {
    next(error);
  }
};
