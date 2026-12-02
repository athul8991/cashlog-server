class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.expose = status < 500;
    if (details !== undefined) this.details = details;
    Error.captureStackTrace(this, ApiError);
  }
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = { ApiError, asyncHandler };
