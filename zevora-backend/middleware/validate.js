const ApiError = require("../utils/ApiError");

/**
 * Zod validation middleware factory.
 * validate({ body: schema, query: schema, params: schema })
 * Parsed data is attached to req.validated.
 */
const validate = (schemas) => (req, res, next) => {
  const errors = [];
  const validated = {};

  const run = (schema, value, source) => {
    if (!schema) return;
    const result = schema.safeParse(value);
    if (!result.success) {
      errors.push(...result.error.issues.map((i) => `${source}.${i.path.join(".")}: ${i.message}`));
    } else {
      validated[source] = result.data;
    }
  };

  run(schemas.body, req.body, "body");
  run(schemas.query, req.query, "query");
  run(schemas.params, req.params, "params");

  if (errors.length) return next(new ApiError(400, "Validation failed", errors));
  req.validated = validated;
  return next();
};

module.exports = validate;
