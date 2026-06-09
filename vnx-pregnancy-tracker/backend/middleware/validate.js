const buildMessage = (error) =>
  error.issues
    .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
    .join("; ");

const validate = (source, schema) => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: buildMessage(result.error),
    });
  }

  req[source] = result.data;
  return next();
};

const validateBody = (schema) => validate("body", schema);
const validateParams = (schema) => validate("params", schema);
const validateQuery = (schema) => validate("query", schema);

module.exports = {
  validateBody,
  validateParams,
  validateQuery,
};
