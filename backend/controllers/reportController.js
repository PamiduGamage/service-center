import Invoice from '../models/Invoice.js';
import JobCard from '../models/JobCard.js';
import SparePart from '../models/SparePart.js';
import JobPartUsage from '../models/JobPartUsage.js';
import { sendSuccess, sendError } from '../utils/responseHandler.js';

// @desc    Get daily revenue
// @route   GET /api/reports/daily-revenue
// @access  Private/Admin
export const getDailyRevenue = async (req, res, next) => {
  try {
    const { date } = req.query;

    const startDate = date ? new Date(date) : new Date();
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    const revenue = await Invoice.aggregate([
      {
        $match: {
          invoiceDate: {
            $gte: startDate,
            $lt: endDate,
          },
          paymentStatus: { $in: ['PAID', 'PARTIALLY_PAID'] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalInvoices: { $sum: 1 },
          totalTax: { $sum: '$taxAmount' },
        },
      },
    ]);

    const result = revenue.length > 0 ? revenue[0] : { totalRevenue: 0, totalInvoices: 0, totalTax: 0 };

    sendSuccess(res, 'Daily revenue fetched successfully', {
      date: startDate.toISOString().split('T')[0],
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly revenue
// @route   GET /api/reports/monthly-revenue
// @access  Private/Admin
export const getMonthlyRevenue = async (req, res, next) => {
  try {
    const { year, month } = req.query;

    const currentDate = new Date();
    const reportYear = parseInt(year) || currentDate.getFullYear();
    const reportMonth = parseInt(month) || currentDate.getMonth();

    const startDate = new Date(reportYear, reportMonth, 1);
    const endDate = new Date(reportYear, reportMonth + 1, 1);

    const revenue = await Invoice.aggregate([
      {
        $match: {
          invoiceDate: {
            $gte: startDate,
            $lt: endDate,
          },
          paymentStatus: { $in: ['PAID', 'PARTIALLY_PAID'] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalInvoices: { $sum: 1 },
          totalTax: { $sum: '$taxAmount' },
          totalDiscount: { $sum: '$discount' },
        },
      },
    ]);

    const result = revenue.length > 0 ? revenue[0] : { totalRevenue: 0, totalInvoices: 0, totalTax: 0, totalDiscount: 0 };

    sendSuccess(res, 'Monthly revenue fetched successfully', {
      month: `${reportYear}-${String(reportMonth + 1).padStart(2, '0')}`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory summary
// @route   GET /api/reports/inventory-summary
// @access  Private
export const getInventorySummary = async (req, res, next) => {
  try {
    const inventorySummary = await SparePart.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $group: {
          _id: null,
          totalItems: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
          lowStockItems: {
            $sum: {
              $cond: [{ $lte: ['$quantity', '$reorderLevel'] }, 1, 0],
            },
          },
          totalQuantity: { $sum: '$quantity' },
        },
      },
    ]);

    const result = inventorySummary.length > 0 ? inventorySummary[0] : { totalItems: 0, totalValue: 0, lowStockItems: 0, totalQuantity: 0 };

    sendSuccess(res, 'Inventory summary fetched successfully', result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get completed jobs
// @route   GET /api/reports/completed-jobs
// @access  Private
export const getCompletedJobs = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate) : new Date();

    const completedJobs = await JobCard.aggregate([
      {
        $match: {
          status: 'CLOSED',
          completionDate: {
            $gte: start,
            $lte: end,
          },
        },
      },
      {
        $group: {
          _id: null,
          totalJobs: { $sum: 1 },
          totalLaborCost: { $sum: '$laborCost' },
          averageLaborCost: { $avg: '$laborCost' },
        },
      },
    ]);

    const result = completedJobs.length > 0 ? completedJobs[0] : { totalJobs: 0, totalLaborCost: 0, averageLaborCost: 0 };

    sendSuccess(res, 'Completed jobs report fetched successfully', result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue breakdown by service type
// @route   GET /api/reports/revenue-by-service
// @access  Private/Admin
export const getRevenueByService = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const end = endDate ? new Date(endDate) : new Date();

    const revenueByService = await Invoice.aggregate([
      {
        $match: {
          invoiceDate: {
            $gte: start,
            $lt: end,
          },
          paymentStatus: { $in: ['PAID', 'PARTIALLY_PAID'] },
        },
      },
      {
        $lookup: {
          from: 'jobcards',
          localField: 'jobCardId',
          foreignField: '_id',
          as: 'jobCard',
        },
      },
      {
        $unwind: '$jobCard',
      },
      {
        $lookup: {
          from: 'servicebookings',
          localField: 'jobCard.bookingId',
          foreignField: '_id',
          as: 'booking',
        },
      },
      {
        $unwind: '$booking',
      },
      {
        $group: {
          _id: '$booking.serviceType',
          revenue: { $sum: '$totalAmount' },
          jobs: { $sum: 1 },
          averageRevenue: { $avg: '$totalAmount' },
        },
      },
      {
        $sort: { revenue: -1 },
      },
    ]);

    sendSuccess(res, 'Revenue by service type fetched successfully', revenueByService);
  } catch (error) {
    next(error);
  }
};

// @desc    Get top spare parts used
// @route   GET /api/reports/top-spare-parts
// @access  Private
export const getTopSpareParts = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topParts = await JobPartUsage.aggregate([
      {
        $group: {
          _id: '$partId',
          totalUsed: { $sum: '$quantityUsed' },
          totalCost: { $sum: '$totalPrice' },
          jobs: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'spareparts',
          localField: '_id',
          foreignField: '_id',
          as: 'part',
        },
      },
      {
        $unwind: '$part',
      },
      {
        $sort: { totalUsed: -1 },
      },
      {
        $limit: parseInt(limit),
      },
      {
        $project: {
          partCode: '$part.partCode',
          partName: '$part.partName',
          totalUsed: 1,
          totalCost: 1,
          jobs: 1,
        },
      },
    ]);

    sendSuccess(res, 'Top spare parts fetched successfully', topParts);
  } catch (error) {
    next(error);
  }
};
