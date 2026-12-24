export function notFound(req, res) {
  res.status(404).send({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises an error handler by its 4 parameters
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).send({
    message: status === 500 ? "Something went wrong on the server" : err.message,
  });
}
