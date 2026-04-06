export const sanitizeNameInput = (value = '') =>
  value.replace(/[^A-Za-z\s'-]/g, '').replace(/\s{2,}/g, ' ');

export const sanitizePhoneInput = (value = '') =>
  value.replace(/\D/g, '').slice(0, 10);
