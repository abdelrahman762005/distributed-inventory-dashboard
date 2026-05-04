const express = require("express");
const statsController = require("../controllers/statsController");
const ensureDatabaseConnected = require("../middleware/ensureDatabaseConnected");

const router = express.Router();

router.get("/stats", ensureDatabaseConnected, statsController.getStats);

module.exports = router;
