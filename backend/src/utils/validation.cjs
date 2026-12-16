const text = (value, max = 100) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const validEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = password =>
  typeof password === 'string' && password.length >= 10 && password.length <= 128;
// Query strings arrive as text: accept only whole numbers within 1..max; a missing value uses the default.
const pageNumber = (value, fallback, max) => {
  if (value === undefined) return fallback;
  const number = typeof value === 'string' && /^\d{1,6}$/.test(value) ? Number(value) : 0;
  return number >= 1 && number <= max ? number : 0;
};
module.exports = { text, validEmail, validPassword, pageNumber };
