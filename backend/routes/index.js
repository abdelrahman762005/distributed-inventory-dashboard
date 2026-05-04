const express = require("express");
const databaseRoutes = require("./databaseRoutes");
const productRoutes = require("./productRoutes");
const seedRoutes = require("./seedRoutes");
const statsRoutes = require("./statsRoutes");

const router = express.Router();

router.use("/products", productRoutes);
router.use("/", statsRoutes);
router.use("/", databaseRoutes);
router.use("/", seedRoutes);

module.exports = router;
