const { Product, calculateStatus } = require("../models/Product");
const sampleProducts = require("../seed/seedData");
const { getReplicaWriteConcern } = require("../config/writeConcern");
const { mirrorProduct, mirrorProducts, removeMirroredProduct } = require("./mongoMirror");
const createHttpError = require("../utils/httpError");
const { isValidObjectId } = require("../utils/objectId");

const editableProductFields = [
  "productName",
  "category",
  "quantity",
  "price",
  "supplier",
  "warehouseLocation"
];

// One place for product id validation keeps controllers clean.
function assertValidProductId(id) {
  if (!isValidObjectId(id)) {
    throw createHttpError(400, "Invalid product id");
  }
}

async function getProducts() {
  return Product.find().sort({ lastUpdated: -1 }).lean();
}

async function getProductById(id) {
  assertValidProductId(id);

  const product = await Product.findById(id).lean();

  if (!product) {
    throw createHttpError(404, "Product not found");
  }

  return product;
}

async function createProduct(productData) {
  const product = new Product(productData);
  await product.save({ writeConcern: getReplicaWriteConcern() });
  await mirrorProduct(product);
  return product;
}

async function updateProduct(id, productData) {
  assertValidProductId(id);

  const product = await Product.findById(id);

  if (!product) {
    throw createHttpError(404, "Product not found");
  }

  editableProductFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(productData, field)) {
      product[field] = productData[field];
    }
  });

  const updatedProduct = await product.save({ writeConcern: getReplicaWriteConcern() });
  await mirrorProduct(updatedProduct);
  return updatedProduct;
}

async function deleteProduct(id) {
  assertValidProductId(id);

  const deletedProduct = await Product.findById(id).lean();

  if (!deletedProduct) {
    throw createHttpError(404, "Product not found");
  }

  await Product.deleteOne({ _id: deletedProduct._id }, { writeConcern: getReplicaWriteConcern() });
  await removeMirroredProduct(deletedProduct._id);

  return deletedProduct;
}

async function getInventoryStats() {
  const products = await Product.find().lean();

  // Build all dashboard numbers in one pass over the products collection.
  const stats = products.reduce(
    (accumulator, product) => {
      const quantity = Number(product.quantity) || 0;
      const price = Number(product.price) || 0;
      const status = calculateStatus(quantity);
      const category = product.category || "Uncategorized";
      const warehouse = product.warehouseLocation || "Unassigned";

      accumulator.totalQuantity += quantity;
      accumulator.totalStockValue += quantity * price;
      accumulator.categories[category] = (accumulator.categories[category] || 0) + 1;
      accumulator.warehouses[warehouse] = (accumulator.warehouses[warehouse] || 0) + 1;
      accumulator.warehouseStockQuantity[warehouse] =
        (accumulator.warehouseStockQuantity[warehouse] || 0) + quantity;

      if (status === "Low Stock") {
        accumulator.lowStock += 1;
      } else if (status === "Out of Stock") {
        accumulator.outOfStock += 1;
      } else {
        accumulator.availableProducts += 1;
      }

      return accumulator;
    },
    {
      totalProducts: products.length,
      lowStock: 0,
      outOfStock: 0,
      availableProducts: 0,
      totalStockValue: 0,
      totalQuantity: 0,
      categories: {},
      warehouses: {},
      warehouseStockQuantity: {}
    }
  );

  return {
    ...stats,
    totalStockValue: Number(stats.totalStockValue.toFixed(2)),
    categoriesCount: Object.keys(stats.categories).length,
    warehousesCount: Object.keys(stats.warehouses).length
  };
}

async function seedProducts() {
  const existingProducts = await Product.countDocuments();

  if (existingProducts > 0) {
    return {
      message: "Sample data was not inserted because products already exist.",
      insertedCount: 0,
      products: []
    };
  }

  const now = Date.now();
  const products = sampleProducts.map((product, index) => ({
    ...product,
    status: calculateStatus(product.quantity),
    lastUpdated: new Date(now - index * 1000 * 60 * 13)
  }));

  const insertedProducts = await Product.insertMany(products, {
    ordered: true,
    writeConcern: getReplicaWriteConcern()
  });
  await mirrorProducts(insertedProducts);

  return {
    message: "Sample data inserted successfully.",
    insertedCount: insertedProducts.length,
    products: insertedProducts
  };
}

module.exports = {
  createProduct,
  deleteProduct,
  getInventoryStats,
  getProductById,
  getProducts,
  seedProducts,
  updateProduct
};
