const inventoryService = require("../services/inventoryService");

async function getStats(req, res, next) {
  try {
    const stats = await inventoryService.getInventoryStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStats
};
