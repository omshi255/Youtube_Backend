import { StatusCodes } from 'http-status-codes';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || StatusCodes.BAD_REQUEST;
  const message = err.message || 'Something went wrong';
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }
  res.status(status).json({
    success: false,
    error: {
      message,
      details: err.details || undefined
    }
  });
}
