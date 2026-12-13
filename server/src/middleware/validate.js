const ApiError = require('../utils/ApiError');

// validate(schema, 'body' | 'query' | 'params') checks the request,
// stores the cleaned data on req.validated, or forwards a 400.
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || null,
        message: issue.message,
      }));
      return next(ApiError.badRequest('Validation failed', details));
    }
    req.validated = result.data;
    next();
  };
}

module.exports = validate;