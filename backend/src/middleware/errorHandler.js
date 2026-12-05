
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error(err);

  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = { message: message.join(', '), statusCode: 400 };
  }

  if (err.name === 'MulterError' || (err.message && err.message.startsWith('Invalid file type'))) {
    const message = err.name === 'MulterError' ? 'File upload error: ' + err.message : err.message;
    error = { message, statusCode: 400 };
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    error = { message: 'Not authorized, invalid or expired token', statusCode: 401 };
  }

  const statusCode = error.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : error.message || 'Server Error';

  res.status(statusCode).json({
    success: false,
    error: message
  });
};

module.exports = errorHandler;