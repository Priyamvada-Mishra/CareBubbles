const success = (res, data, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const created = (res, data, message = 'Created') =>
  success(res, data, message, 201);

const badRequest = (res, message = 'Bad request') =>
  res.status(400).json({ success: false, message });

const notFound = (res, message = 'Resource not found') =>
  res.status(404).json({ success: false, message });

module.exports = { success, created, badRequest, notFound };
