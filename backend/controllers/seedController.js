const inventoryService = require("../services/inventoryService");

async function seedProducts(req, res, next) {
  try {
    const result = await inventoryService.seedProducts();
    const statusCode = result.insertedCount > 0 ? 201 : 200;
    res.status(statusCode).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  seedProducts
};
