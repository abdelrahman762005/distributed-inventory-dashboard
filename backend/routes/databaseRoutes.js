const express = require("express");
const databaseController = require("../controllers/databaseController");

const router = express.Router();

router.get("/db-status", databaseController.getDbStatus);
router.get("/replica-product-check", databaseController.checkReplicaProduct);

module.exports = router;
