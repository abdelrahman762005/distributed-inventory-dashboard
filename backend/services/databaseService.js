const mongoose = require("mongoose");
const {
  DEFAULT_DATABASE,
  REPLICA_SET_NAME,
  getDirectUri,
  getReplicaHosts
} = require("../config/replica");

function normalizeMongoRole(stateStr) {
  if (!stateStr) {
    return "Unknown";
  }

  const role = stateStr.toLowerCase();

  if (role === "primary") {
    return "Primary";
  }

  if (role === "secondary") {
    return "Secondary";
  }

  return "Unknown";
}

function getUnavailableReplicaStatus(reason = "Replica set status command unavailable") {
  const replicaHosts = getReplicaHosts();

  return {
    replicaSetName: REPLICA_SET_NAME,
    source: "unavailable",
    message: reason,
    nodes: replicaHosts.map((host, index) => ({
      nodeName: `Node ${index + 1}`,
      host,
      role: "Unknown",
      health: 0,
      status: "Unavailable"
    }))
  };
}

async function getReplicaStatus() {
  if (mongoose.connection.readyState !== 1) {
    return getUnavailableReplicaStatus("MongoDB is not connected. Start the replica set to read live status.");
  }

  try {
    const adminDb = mongoose.connection.db.admin();
    const status = await adminDb.command({ replSetGetStatus: 1 });
    const replicaHosts = getReplicaHosts();

    const nodes = replicaHosts.map((host, index) => {
      const port = host.split(":")[1];
      const member = status.members.find((item) => item.name === host || item.name.endsWith(`:${port}`));
      const role = normalizeMongoRole(member?.stateStr);

      return {
        nodeName: `Node ${index + 1}`,
        host,
        role,
        health: member?.health ?? 0,
        status: member?.health === 1 ? "Healthy" : "Unknown",
        lastHeartbeat: member?.lastHeartbeatRecv || member?.lastHeartbeat || null
      };
    });

    return {
      replicaSetName: status.set || REPLICA_SET_NAME,
      source: "real",
      nodes
    };
  } catch (error) {
    return getUnavailableReplicaStatus(error.message);
  }
}

function formatReplicaProduct(product) {
  if (!product) {
    return {
      productName: "-",
      quantity: "-",
      price: "-",
      warehouseLocation: "-",
      status: "-",
      lastUpdated: null
    };
  }

  return {
    productName: product.productName || "-",
    quantity: product.quantity ?? "-",
    price: product.price ?? "-",
    warehouseLocation: product.warehouseLocation || "-",
    status: product.status || "-",
    lastUpdated: product.lastUpdated || null
  };
}

async function readProductFromReplicaNode(host, index, productName) {
  let connection;

  try {
    connection = await mongoose
      .createConnection(`${getDirectUri(host, DEFAULT_DATABASE)}&readPreference=secondaryPreferred`, {
        serverSelectionTimeoutMS: 5000
      })
      .asPromise();

    const product = await connection.db.collection("products").findOne({ productName });

    return {
      nodeName: `Node ${index + 1}`,
      host,
      found: Boolean(product),
      result: product ? "Found" : "Not Found",
      ...formatReplicaProduct(product)
    };
  } catch (error) {
    return {
      nodeName: `Node ${index + 1}`,
      host,
      found: false,
      result: "Unavailable",
      error: error.message,
      ...formatReplicaProduct(null)
    };
  } finally {
    await connection?.close().catch(() => {});
  }
}

async function checkProductAcrossReplicaNodes(productName) {
  const hosts = getReplicaHosts();
  const nodes = await Promise.all(
    hosts.map((host, index) => readProductFromReplicaNode(host, index, productName))
  );

  return {
    collection: `${DEFAULT_DATABASE}.products`,
    query: { productName },
    command: `db.products.findOne({ productName: "${productName}" })`,
    checkedAt: new Date().toISOString(),
    nodes
  };
}

module.exports = {
  checkProductAcrossReplicaNodes,
  getReplicaStatus
};
