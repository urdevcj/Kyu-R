export function errorHandler(err, req, res, next) {
  const status = err.status ?? 500;
  const isOperational = err.isOperational ?? false;

  console.error({
    message: err.message,
    status,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  if (isOperational) {
    return res.status(status).json({
      code: err.code ?? 'REQUEST_FAILED',
      message: err.message,
    });
  }

  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' });
}

export class AppError extends Error {
  constructor(message, status = 500, code = 'REQUEST_FAILED') {
    super(message);
    this.status = status;
    this.code = code;
    this.isOperational = true;
  }
}
