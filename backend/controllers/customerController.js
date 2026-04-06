import Customer from '../models/Customer.js';
import Vehicle from '../models/Vehicle.js';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';

// @desc    Create customer
// @route   POST /api/customers
// @access  Private/Admin, Service Advisor
export const createCustomer = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, address } = req.body;

    const customer = await Customer.create({
      firstName,
      lastName,
      email,
      phone,
      address: address || {},
    });

    sendSuccess(res, 'Customer created successfully', customer, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
export const getCustomers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const customers = await Customer.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const customerIds = customers.map((c) => c._id);
    const vehicleCounts = await Vehicle.aggregate([
      { $match: { customerId: { $in: customerIds } } },
      { $group: { _id: '$customerId', count: { $sum: 1 } } },
    ]);
    const countsMap = vehicleCounts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    const customersWithVehicles = customers.map((customer) => ({
      ...customer.toObject(),
      vehiclesCount: countsMap[customer._id.toString()] || 0,
    }));

    const total = await Customer.countDocuments();

    sendPaginatedResponse(res, 'Customers fetched successfully', customersWithVehicles, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
export const getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('userId', '-password');

    if (!customer) {
      return sendError(res, 'Customer not found', 404);
    }

    sendSuccess(res, 'Customer fetched successfully', customer);
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private/Admin, Service Advisor
export const updateCustomer = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, address } = req.body;

    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      return sendError(res, 'Customer not found', 404);
    }

    customer.firstName = firstName || customer.firstName;
    customer.lastName = lastName || customer.lastName;
    customer.email = email || customer.email;
    customer.phone = phone || customer.phone;
    if (address) {
      customer.address = { ...customer.address, ...address };
    }

    await customer.save();

    sendSuccess(res, 'Customer updated successfully', customer);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private/Admin
export const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return sendError(res, 'Customer not found', 404);
    }

    sendSuccess(res, 'Customer deleted successfully', customer);
  } catch (error) {
    next(error);
  }
};

// @desc    Get vehicles for authenticated customer
// @route   GET /api/customers/me/vehicles
// @access  Private/Customer
export const getCustomerVehicles = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ userId: req.userId });

    if (!customer) {
      return sendError(res, 'Customer profile not found', 404);
    }

    const vehicles = await Vehicle.find({ customerId: customer._id }).sort({ createdAt: -1 });

    sendSuccess(res, 'Registered vehicles fetched successfully', vehicles);
  } catch (error) {
    next(error);
  }
};

// @desc    Search customers
// @route   GET /api/customers/search/query
// @access  Private
export const searchCustomers = async (req, res, next) => {
  try {
    const { query } = req.query;

    if (!query) {
      return sendError(res, 'Search query is required', 400);
    }

    const customers = await Customer.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } });

    sendSuccess(res, 'Customers found', customers);
  } catch (error) {
    next(error);
  }
};
