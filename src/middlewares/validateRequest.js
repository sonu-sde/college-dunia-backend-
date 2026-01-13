const { ApiError } = require('./errorHandler');

/**
 * Validation middleware factory
 * Validates request data against a Joi schema
 * 
 * @param {Object} schema - Joi validation schema object
 * @param {string} schema.body - Schema for request body
 * @param {string} schema.query - Schema for query parameters
 * @param {string} schema.params - Schema for URL parameters
 * @returns {Function} Express middleware function
 * 
 * @example
 * const schema = {
 *   body: Joi.object({
 *     email: Joi.string().email().required(),
 *     password: Joi.string().min(8).required(),
 *   }),
 * };
 * router.post('/login', validateRequest(schema), authController.login);
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    const validationErrors = [];
    
    // Validate each part of the request
    ['body', 'query', 'params'].forEach((key) => {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], {
          abortEarly: false,
          stripUnknown: true,
        });
        
        if (error) {
          const messages = error.details.map((detail) => ({
            field: detail.path.join('.'),
            message: detail.message.replace(/['"]/g, ''),
          }));
          validationErrors.push(...messages);
        } else {
          // Replace request data with validated/sanitized data
          req[key] = value;
        }
      }
    });
    
    if (validationErrors.length > 0) {
      const errorMessage = validationErrors
        .map((err) => `${err.field}: ${err.message}`)
        .join(', ');
      
      return next(new ApiError(400, `Validation Error: ${errorMessage}`));
    }
    
    next();
  };
};

module.exports = validateRequest;
