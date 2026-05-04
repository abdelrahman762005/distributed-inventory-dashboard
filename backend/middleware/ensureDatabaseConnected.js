const mongoose = require("mongoose");
const createHttpError = require("../utils/httpError");

function ensureDatabaseConnected(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(createHttpError(503, "MongoDB replica set is not connected yet."));
  }

  next();
}

module.exports = ensureDatabaseConnected;
