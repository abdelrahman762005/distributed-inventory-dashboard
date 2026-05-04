const express = require("express");
const seedController = require("../controllers/seedController");
const ensureDatabaseConnected = require("../middleware/ensureDatabaseConnected");

const router = express.Router();

router.post("/seed", ensureDatabaseConnected, seedController.seedProducts);

module.exports = router;
