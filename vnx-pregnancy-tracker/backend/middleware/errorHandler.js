const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);

  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Server error" : err.message,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
