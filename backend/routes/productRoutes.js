const express = require("express");
const productController = require("../controllers/productController");
const ensureDatabaseConnected = require("../middleware/ensureDatabaseConnected");

const router = express.Router();

router.use(ensureDatabaseConnected);

router.get("/", productController.listProducts);
router.get("/:id", productController.getProduct);
router.post("/", productController.createProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

module.exports = router;
