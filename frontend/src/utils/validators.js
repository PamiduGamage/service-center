const namePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
const phonePattern = /^[0-9]{10}$/;

export const validateCustomer = (data) => {
  const errors = {};
  if (!data.firstName || data.firstName.trim().length < 2) errors.firstName = 'First name is required (min 2 chars)';
  else if (!namePattern.test(data.firstName.trim())) errors.firstName = 'First name can contain letters only';
  if (!data.lastName || data.lastName.trim().length < 1) errors.lastName = 'Last name is required';
  else if (!namePattern.test(data.lastName.trim())) errors.lastName = 'Last name can contain letters only';
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Valid email is required';
  if (!data.phone || !phonePattern.test(data.phone)) errors.phone = 'Phone number must be exactly 10 digits';
  return { valid: Object.keys(errors).length === 0, errors };
};

export const validateVehicle = (data) => {
  const errors = {};
  if (!data.registrationNumber || data.registrationNumber.trim().length < 2) errors.registrationNumber = 'Registration is required';
  if (!data.make || data.make.trim().length < 1) errors.make = 'Make is required';
  if (data.year && (+data.year < 1900 || +data.year > new Date().getFullYear() + 1)) errors.year = 'Enter a valid year';
  if (!data.customerId || data.customerId.trim().length === 0) errors.customerId = 'Owner (Customer ID) is required';
  return { valid: Object.keys(errors).length === 0, errors };
};

export const validateJobCard = (data) => {
  const errors = {};
  if (!data.vehicleId || data.vehicleId.trim().length === 0) errors.vehicleId = 'Vehicle is required';
  return { valid: Object.keys(errors).length === 0, errors };
};

export const validateInvoice = (data) => {
  const errors = {};
  if (!data.jobCardId || data.jobCardId.trim().length === 0) errors.jobCardId = 'Job card is required';
  if (data.taxRate !== undefined && (isNaN(data.taxRate) || data.taxRate < 0)) errors.taxRate = 'Tax rate must be >= 0';
  if (data.discount !== undefined && (isNaN(data.discount) || data.discount < 0)) errors.discount = 'Discount must be >= 0';
  if (data.dueDate) {
    const dueDate = new Date(data.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dueDate < today) {
      errors.dueDate = 'Due date cannot be in the past. Please select today or a future date';
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
};

export const validateCustomerBooking = (data) => {
  const errors = {};
  if (!data.serviceType || data.serviceType.trim().length === 0) errors.serviceType = 'Service type is required';
  if (!data.bookingDate) {
    errors.bookingDate = 'Booking date is required';
  } else {
    const bookingDate = new Date(data.bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      errors.bookingDate = 'Booking date cannot be in the past. Please select today or a future date';
    }
  }
  if (!data.vehicle) errors.vehicle = 'Vehicle information is required';
  if (data.vehicle && !data.vehicle.registrationNumber) errors.vehicleRegistration = 'Vehicle registration number is required';
  if (data.vehicle && !data.vehicle.make) errors.vehicleMake = 'Vehicle make is required';
  if (data.vehicle && !data.vehicle.model) errors.vehicleModel = 'Vehicle model is required';
  if (data.vehicle && (!data.vehicle.year || isNaN(data.vehicle.year))) errors.vehicleYear = 'Valid vehicle year is required';
  return { valid: Object.keys(errors).length === 0, errors };
};

export const validateBooking = (data) => {
  const errors = {};
  if (!data.customerId || data.customerId.trim().length === 0) errors.customerId = 'Customer is required';
  if (!data.vehicleId || data.vehicleId.trim().length === 0) errors.vehicleId = 'Vehicle is required';
  if (!data.bookingDate) {
    errors.bookingDate = 'Booking date is required';
  } else {
    const bookingDate = new Date(data.bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      errors.bookingDate = 'Booking date cannot be in the past. Please select today or a future date';
    }
  }
  if (!data.serviceType || data.serviceType.trim().length === 0) errors.serviceType = 'Service type is required';
  return { valid: Object.keys(errors).length === 0, errors };
};
