const mongoose = require("mongoose");
const { getMongoUri } = require("../config/replica");
const { Product } = require("../models/Product");
const { mirrorProducts } = require("../services/mongoMirror");

async function main() {
  await mongoose.connect(getMongoUri(), {
    serverSelectionTimeoutMS: 5000
  });

  const products = await Product.find().lean();
  await mirrorProducts(products);

  console.log(`Synced ${products.length} products to localhost:27017 Compass mirror.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Could not sync Compass mirror:");
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
