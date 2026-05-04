const mongoose = require("mongoose");

const MIRROR_URI = process.env.MONGO_MIRROR_URI || "mongodb://127.0.0.1:27017/inventoryDB";
const MIRROR_ENABLED = process.env.MONGO_MIRROR_ENABLED !== "false";
const COLLECTION_NAME = "products";

let mirrorConnectionPromise = null;

function normalizeDocument(document) {
  if (!document) {
    return null;
  }

  if (typeof document.toObject === "function") {
    return document.toObject({ depopulate: true });
  }

  return { ...document };
}

async function getMirrorConnection() {
  if (!MIRROR_ENABLED) {
    return null;
  }

  if (!mirrorConnectionPromise) {
    mirrorConnectionPromise = mongoose
      .createConnection(MIRROR_URI, {
        serverSelectionTimeoutMS: 3000
      })
      .asPromise()
      .catch((error) => {
        mirrorConnectionPromise = null;
        throw error;
      });
  }

  return mirrorConnectionPromise;
}

async function runMirrorOperation(operationName, operation) {
  if (!MIRROR_ENABLED) {
    return;
  }

  try {
    const connection = await getMirrorConnection();
    await operation(connection.db.collection(COLLECTION_NAME));
  } catch (error) {
    console.warn(`MongoDB Compass mirror ${operationName} failed: ${error.message}`);
  }
}

async function mirrorProduct(document) {
  const product = normalizeDocument(document);

  if (!product?._id) {
    return;
  }

  await runMirrorOperation("upsert", async (collection) => {
    await collection.replaceOne({ _id: product._id }, product, { upsert: true });
  });
}

async function mirrorProducts(documents) {
  const products = documents.map(normalizeDocument).filter((product) => product?._id);

  if (!products.length) {
    return;
  }

  await runMirrorOperation("bulk upsert", async (collection) => {
    await collection.bulkWrite(
      products.map((product) => ({
        replaceOne: {
          filter: { _id: product._id },
          replacement: product,
          upsert: true
        }
      })),
      { ordered: true }
    );
  });
}

async function removeMirroredProduct(productId) {
  if (!productId) {
    return;
  }

  await runMirrorOperation("delete", async (collection) => {
    await collection.deleteOne({ _id: productId });
  });
}

module.exports = {
  mirrorProduct,
  mirrorProducts,
  removeMirroredProduct
};
