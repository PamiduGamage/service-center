import { body, validationResult } from 'express-validator';
import { NAME_REGEX, PHONE_REGEX } from './fieldRules.js';

// Validation error handler
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

// Auth validations
export const validateRegister = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .matches(NAME_REGEX)
    .withMessage('First name can contain letters only'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .matches(NAME_REGEX)
    .withMessage('Last name can contain letters only'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(PHONE_REGEX)
    .withMessage('Phone number must be exactly 10 digits'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['ADMIN', 'SERVICE_ADVISOR', 'TECHNICIAN', 'CUSTOMER'])
    .withMessage('Invalid role'),
];

export const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Customer validations
export const validateCustomer = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .matches(NAME_REGEX)
    .withMessage('First name can contain letters only'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .matches(NAME_REGEX)
    .withMessage('Last name can contain letters only'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(PHONE_REGEX)
    .withMessage('Phone number must be exactly 10 digits'),
];

export const validateTechnician = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .matches(NAME_REGEX)
    .withMessage('First name can contain letters only'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .matches(NAME_REGEX)
    .withMessage('Last name can contain letters only'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(PHONE_REGEX)
    .withMessage('Phone number must be exactly 10 digits'),
  body('specialty')
    .optional()
    .isIn(['ENGINE', 'TRANSMISSION', 'ELECTRICAL', 'BODYWORK', 'GENERAL'])
    .withMessage('Invalid specialty'),
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative number'),
  body('status')
    .optional()
    .isIn(['AVAILABLE', 'BUSY', 'ON_LEAVE'])
    .withMessage('Invalid status'),
];

// Vehicle validations
export const validateVehicle = [
  body('customerId').isMongoId().withMessage('Valid customer ID is required'),
  body('registrationNumber').trim().notEmpty().withMessage('Registration number is required'),
  body('make').trim().notEmpty().withMessage('Vehicle make is required'),
  body('model').trim().notEmpty().withMessage('Vehicle model is required'),
  body('year').isInt({ min: 1900, max: new Date().getFullYear() }).withMessage('Valid year is required'),
];

// Service booking validations
export const validateServiceBooking = [
  body('customerId').isMongoId().withMessage('Valid customer ID is required'),
  body('vehicleId').isMongoId().withMessage('Valid vehicle ID is required'),
  body('bookingDate').isISO8601().withMessage('Valid booking date is required'),
  body('serviceType').trim().notEmpty().withMessage('Service type is required'),
  body('estimatedCost').optional().isFloat({ min: 0 }).withMessage('Estimated cost must be a non-negative number'),
  body('mileage').optional().isInt({ min: 0 }).withMessage('Mileage must be a non-negative integer'),
  body('description').optional().trim().isString().withMessage('Description must be a string'),
];

// Validation for updating a service booking (PUT) - allow partial updates
export const validateServiceBookingUpdate = [
  body('customerId').optional().isMongoId().withMessage('Valid customer ID is required'),
  body('vehicleId').optional().isMongoId().withMessage('Valid vehicle ID is required'),
  body('bookingDate').optional().isISO8601().withMessage('Valid booking date is required'),
  body('serviceType').optional().trim().notEmpty().withMessage('Service type is required'),
  body('status').optional().isIn(['PENDING','CONFIRMED','PROCESS','COMPLETED','CANCELLED']).withMessage('Invalid status'),
  body('estimatedCost').optional().isFloat({ min: 0 }).withMessage('Estimated cost must be a non-negative number'),
  body('mileage').optional().isInt({ min: 0 }).withMessage('Mileage must be a non-negative integer'),
  body('description').optional().trim().isString().withMessage('Description must be a string'),
];

// Validation for customer bookings (from customer portal)
export const validateCustomerBooking = [
  body('bookingDate').isISO8601().withMessage('Valid booking date is required'),
  body('serviceType').trim().notEmpty().withMessage('Service type is required'),
  body('vehicle').notEmpty().withMessage('Vehicle information is required'),
  body('vehicle.registrationNumber').trim().notEmpty().withMessage('Vehicle registration number is required'),
  body('vehicle.make').trim().notEmpty().withMessage('Vehicle make is required'),
  body('vehicle.model').trim().notEmpty().withMessage('Vehicle model is required'),
  body('vehicle.year').isInt({ min: 1900, max: new Date().getFullYear() }).withMessage('Valid vehicle year is required'),
  body('mileage').optional().isInt({ min: 0 }).withMessage('Mileage must be a non-negative integer'),
  body('description').optional().trim().isString().withMessage('Description must be a string'),
];

// Job card validations
export const validateJobCard = [
  body('bookingId').optional().isMongoId().withMessage('Valid booking ID is required'),
  body('vehicleId').optional().isMongoId().withMessage('Valid vehicle ID is required'),
];

// Validation for creating job card from frontend: require vehicleId or vehicleRegNumber
export const validateJobCardCreate = [
  body().custom((_, { req }) => {
    if (!req.body.bookingId && !req.body.vehicleId && !req.body.vehicleRegNumber && !req.body.vehicleReg) {
      throw new Error('bookingId, vehicleId, or vehicleRegNumber (or vehicleReg) is required');
    }
    return true;
  }),
  body('vehicleId').optional().isMongoId().withMessage('Valid vehicle ID is required'),
  body('vehicleRegNumber').optional().trim().notEmpty().withMessage('Vehicle registration is required'),
  body('vehicleReg').optional().trim().notEmpty().withMessage('Vehicle registration is required'),
  body('bookingId').optional().isMongoId().withMessage('Valid booking ID is required'),
  body('technicianName').optional().trim().isString().withMessage('Technician name must be a string'),
];

// Spare part validations
export const validateSparePart = [
  body('partCode').trim().notEmpty().withMessage('Part code is required'),
  body('partName').trim().notEmpty().withMessage('Part name is required'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Valid unit price is required'),
  body('quantity').isInt({ min: 0 }).withMessage('Valid quantity is required'),
  body('reorderLevel').isInt({ min: 0 }).withMessage('Valid reorder level is required'),
];

// Invoice validations
export const validateInvoice = [
  body('jobCardId').isMongoId().withMessage('Valid job card ID is required'),
  body('dueDate').optional().isISO8601().withMessage('Valid due date is required'),
];
