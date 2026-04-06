import SparePart from '../models/SparePart.js';
import { sendSuccess, sendError, sendPaginatedResponse } from '../utils/responseHandler.js';

// @desc    Create spare part
// @route   POST /api/spare-parts
// @access  Private/Admin
export const createSparePart = async (req, res, next) => {
  try {
    const { partCode, partName, description, unitPrice, quantity, reorderLevel, supplier, category } = req.body;

    const sparePart = await SparePart.create({
      partCode,
      partName,
      description,
      unitPrice,
      quantity,
      reorderLevel,
      supplier: supplier || {},
      category,
    });

    sendSuccess(res, 'Spare part created successfully', sparePart, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all spare parts
// @route   GET /api/spare-parts
// @access  Private
export const getSpareParts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { lowStockOnly } = req.query;

    let query = { isActive: true };

    if (lowStockOnly === 'true') {
      // Aggregate for low stock detection
      const spareParts = await SparePart.find(query).where('quantity').lte('reorderLevel');

      const total = spareParts.length;

      return sendPaginatedResponse(res, 'Low stock spare parts fetched', spareParts.slice(skip, skip + limit), page, limit, total);
    }

    const spareParts = await SparePart.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await SparePart.countDocuments(query);

    sendPaginatedResponse(res, 'Spare parts fetched successfully', spareParts, page, limit, total);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single spare part
// @route   GET /api/spare-parts/:id
// @access  Private
export const getSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);

    if (!sparePart) {
      return sendError(res, 'Spare part not found', 404);
    }

    sendSuccess(res, 'Spare part fetched successfully', sparePart);
  } catch (error) {
    next(error);
  }
};

// @desc    Update spare part
// @route   PUT /api/spare-parts/:id
// @access  Private/Admin
export const updateSparePart = async (req, res, next) => {
  try {
    const { partName, description, unitPrice, quantity, reorderLevel, supplier, category, isActive } = req.body;

    let sparePart = await SparePart.findById(req.params.id);

    if (!sparePart) {
      return sendError(res, 'Spare part not found', 404);
    }

    sparePart.partName = partName || sparePart.partName;
    sparePart.description = description || sparePart.description;
    sparePart.unitPrice = unitPrice !== undefined ? unitPrice : sparePart.unitPrice;
    sparePart.quantity = quantity !== undefined ? quantity : sparePart.quantity;
    sparePart.reorderLevel = reorderLevel !== undefined ? reorderLevel : sparePart.reorderLevel;
    if (supplier) sparePart.supplier = { ...sparePart.supplier, ...supplier };
    sparePart.category = category || sparePart.category;
    sparePart.isActive = isActive !== undefined ? isActive : sparePart.isActive;

    await sparePart.save();

    sendSuccess(res, 'Spare part updated successfully', sparePart);
  } catch (error) {
    next(error);
  }
};

// @desc    Update stock quantity
// @route   PUT /api/spare-parts/:id/update-stock
// @access  Private/Admin
export const updateStock = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    if (quantity === undefined) {
      return sendError(res, 'Quantity is required', 400);
    }

    const sparePart = await SparePart.findById(req.params.id);

    if (!sparePart) {
      return sendError(res, 'Spare part not found', 404);
    }

    sparePart.quantity = quantity;
    await sparePart.save();

    sendSuccess(res, 'Stock updated successfully', sparePart);
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock items
// @route   GET /api/spare-parts/low-stock/list
// @access  Private
export const getLowStockItems = async (req, res, next) => {
  try {
    const lowStockItems = await SparePart.find({
      isActive: true,
      $expr: { $lte: ['$quantity', '$reorderLevel'] },
    }).sort({ quantity: 1 });

    sendSuccess(res, 'Low stock items fetched successfully', lowStockItems);
  } catch (error) {
    next(error);
  }
};

// @desc    Search spare parts
// @route   GET /api/spare-parts/search/query
// @access  Private
export const searchSpareParts = async (req, res, next) => {
  try {
    const { query } = req.query;

    if (!query) {
      return sendError(res, 'Search query is required', 400);
    }

    const spareParts = await SparePart.find(
      { $text: { $search: query }, isActive: true },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } });

    sendSuccess(res, 'Spare parts found', spareParts);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete spare part
// @route   DELETE /api/spare-parts/:id
// @access  Private/Admin
export const deleteSparePart = async (req, res, next) => {
  try {
    const sparePart = await SparePart.findByIdAndDelete(req.params.id);

    if (!sparePart) {
      return sendError(res, 'Spare part not found', 404);
    }

    sendSuccess(res, 'Spare part deleted successfully', sparePart);
  } catch (error) {
    next(error);
  }
};
