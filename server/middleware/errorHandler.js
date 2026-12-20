export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  let status = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid resource identifier";
  }
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }
  if (err.code === 11000) {
    status = 409;
    message = "A duplicate record already exists";
  }

  if (process.env.NODE_ENV !== "test") console.error(err);
  res.status(status).json({ success: false, message });
}
