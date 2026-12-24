import { ApiError } from '../utils/ApiError.js';

export function validate(validatorFn) {
  return (req, res, next) => {
    const errors = validatorFn(req) || [];
    if (errors.length > 0) {
      return next(new ApiError(422, 'Validation failed', errors));
    }
    return next();
  };
}
