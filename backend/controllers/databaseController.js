const databaseService = require("../services/databaseService");
const createHttpError = require("../utils/httpError");

async function getDbStatus(req, res) {
  const status = await databaseService.getReplicaStatus();
  res.json(status);
}

async function checkReplicaProduct(req, res, next) {
  try {
    const productName = String(req.query.productName || "").trim();

    if (!productName) {
      throw createHttpError(400, "Product name is required");
    }

    const result = await databaseService.checkProductAcrossReplicaNodes(productName);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  checkReplicaProduct,
  getDbStatus
};
