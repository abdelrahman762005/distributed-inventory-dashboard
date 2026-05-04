function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid database id"
    });
  }

  res.status(statusCode).json({
    message: error.message || "Internal server error"
  });
}

module.exports = errorHandler;
