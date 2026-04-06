export const NAME_REGEX = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
export const PHONE_REGEX = /^[0-9]{10}$/;

export const isValidName = (value = '') => NAME_REGEX.test(value.trim());
export const isValidPhone = (value = '') => PHONE_REGEX.test(String(value).trim());
