const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(ApiError.badRequest(`Invalid id: ${req.params.id}`));
  }
  next();
}

module.exports = validateObjectId;