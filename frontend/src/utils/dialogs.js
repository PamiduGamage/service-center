import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

const baseOptions = {
  confirmButtonColor: '#2563eb',
  cancelButtonColor: '#94a3b8',
  reverseButtons: true,
  customClass: {
    container: 'app-swal-container',
    popup: 'app-swal-popup',
  },
};

export const getErrorMessage = (error, fallback = 'Something went wrong') => {
  if (typeof error === 'string') return error;
  if (Array.isArray(error)) return error.join('\n');

  const validationMessages = error?.response?.data?.errors
    ?.map((item) => item.message)
    .filter(Boolean);

  if (validationMessages?.length) return validationMessages.join('\n');

  const message = error?.response?.data?.message || error?.message;
  if (Array.isArray(message)) return message.join('\n');
  return message || fallback;
};

export const showSuccess = async (message, title = 'Success') =>
  Swal.fire({
    ...baseOptions,
    icon: 'success',
    title,
    text: message,
  });

export const showError = async (error, title = 'Error') =>
  Swal.fire({
    ...baseOptions,
    icon: 'error',
    title,
    text: getErrorMessage(error),
  });

export const showInfo = async (message, title = 'Info') =>
  Swal.fire({
    ...baseOptions,
    icon: 'info',
    title,
    text: message,
  });

export const confirmAction = async ({
  title,
  text,
  confirmButtonText = 'Confirm',
  cancelButtonText = 'Cancel',
  icon = 'warning',
}) => {
  const result = await Swal.fire({
    ...baseOptions,
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
  });

  return result.isConfirmed;
};

export const promptInput = async ({
  title,
  input = 'text',
  inputLabel,
  inputValue = '',
  inputPlaceholder = '',
  confirmButtonText = 'Submit',
  cancelButtonText = 'Cancel',
  inputValidator,
}) => {
  const result = await Swal.fire({
    ...baseOptions,
    title,
    input,
    inputLabel,
    inputValue,
    inputPlaceholder,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    inputValidator,
  });

  return result;
};
