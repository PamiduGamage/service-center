// Unified response handler for consistent API responses
export const sendResponse = (res, statusCode, success, message, data = null) => {
  const response = {
    success,
    message,
  };

  if (data) {
    response.data = data;
  }

  res.status(statusCode).json(response);
};

// Success response
export const sendSuccess = (res, message, data = null, statusCode = 200) => {
  sendResponse(res, statusCode, true, message, data);
};

// Error response
export const sendError = (res, message, statusCode = 500) => {
  sendResponse(res, statusCode, false, message);
};

// Paginated response
export const sendPaginatedResponse = (res, message, data, page, limit, total, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
};
