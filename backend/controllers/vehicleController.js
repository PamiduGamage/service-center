import Vehicle from '../models/Vehicle.js';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';

// @desc    Create vehicle
// @route   POST /api/vehicles
// @access  Private
export const createVehicle = async (req, res, next) => {
  try {
    const { customerId, registrationNumber, make, model, year, color, vin, engineNumber, fuelType, mileage } =
      req.body;

    const vehicle = await Vehicle.create({
      customerId,
      registrationNumber,
      make,
      model,
      year,
      color,
      vin,
      engineNumber,
      fuelType,
      mileage: mileage || 0,
    });

    sendSuccess(res, 'Vehicle created successfully', vehicle, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Private
export const getVehicles = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { customerId } = req.query;

    const query = {};
    if (customerId) {
      query.customerId = customerId;
    }

    const vehicles = await Vehicle.find(query)
      .populate('customerId', 'firstName lastName email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Vehicle.countDocuments(query);

    sendPaginatedResponse(res, 'Vehicles fetched successfully', vehicles, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
// @access  Private
export const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('customerId', 'firstName lastName email phone');

    if (!vehicle) {
      return sendError(res, 'Vehicle not found', 404);
    }

    sendSuccess(res, 'Vehicle fetched successfully', vehicle);
  } catch (error) {
    next(error);
  }
};

// @desc    Get vehicles by customer
// @route   GET /api/vehicles/customer/:customerId
// @access  Private
export const getVehiclesByCustomer = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ customerId: req.params.customerId });

    if (vehicles.length === 0) {
      return sendSuccess(res, 'No vehicles found for this customer', []);
    }

    sendSuccess(res, 'Vehicles fetched successfully', vehicles);
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private
export const updateVehicle = async (req, res, next) => {
  try {
    const { registrationNumber, make, model, year, color, vin, engineNumber, fuelType, mileage, isActive } = req.body;

    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return sendError(res, 'Vehicle not found', 404);
    }

    vehicle.registrationNumber = registrationNumber || vehicle.registrationNumber;
    vehicle.make = make || vehicle.make;
    vehicle.model = model || vehicle.model;
    vehicle.year = year || vehicle.year;
    vehicle.color = color || vehicle.color;
    vehicle.vin = vin || vehicle.vin;
    vehicle.engineNumber = engineNumber || vehicle.engineNumber;
    vehicle.fuelType = fuelType || vehicle.fuelType;
    vehicle.mileage = mileage !== undefined ? mileage : vehicle.mileage;
    vehicle.isActive = isActive !== undefined ? isActive : vehicle.isActive;

    await vehicle.save();

    sendSuccess(res, 'Vehicle updated successfully', vehicle);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private/Admin
export const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);

    if (!vehicle) {
      return sendError(res, 'Vehicle not found', 404);
    }

    sendSuccess(res, 'Vehicle deleted successfully', vehicle);
  } catch (error) {
    next(error);
  }
};
