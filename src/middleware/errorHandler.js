function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: { message: 'Route not found.' },
  });
}

function errorHandler(err, req, res, next) {
  let status = err.status;
  let message = err.message;

  if (!status) {
    if (err.name === 'ValidationError') {
      status = 422;
    } else if (err.code === 11000) {
      status = 409;
      message = 'This record already exists.';
    } else {
      status = 500;
    }
  }

  if (status >= 500) {
    console.error(err);
  }

  if (!err.expose && status >= 500) {
    message = 'Something went wrong on the server.';
  }

  const error = { message };
  if (err.details !== undefined) error.details = err.details;

  res.status(status).json({ success: false, error });
}

module.exports = { errorHandler, notFound };
