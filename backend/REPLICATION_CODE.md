# MongoDB Replication Code Reference

This file collects the replication-related backend code in one place for discussion and review.
It is documentation only. The application still runs from the organized source files.

## Connection String

Default URI. You can also put the same value in `backend/.mongo-uri` for a local override.

```txt
mongodb://127.0.0.1:27117,127.0.0.1:27118,127.0.0.1:27119/inventoryDB?replicaSet=myReplicaSet
```

## Replica Configuration

Source: `backend/config/replica.js`

```js
const fs = require("fs");
const path = require("path");

const REPLICA_SET_NAME = process.env.REPLICA_SET_NAME || "myReplicaSet";
const DEFAULT_DATABASE = process.env.MONGO_DATABASE || "inventoryDB";
const DEFAULT_REPLICA_HOSTS = ["127.0.0.1:27117", "127.0.0.1:27118", "127.0.0.1:27119"];
const LOCAL_MONGO_URI_FILE = path.join(__dirname, "..", ".mongo-uri");

function readLocalMongoUri() {
  try {
    return fs.readFileSync(LOCAL_MONGO_URI_FILE, "utf8").trim();
  } catch {
    return "";
  }
}

function getConfiguredMongoUri() {
  return process.env.MONGO_URI || readLocalMongoUri();
}

function replaceDatabase(uri, databaseName) {
  const match = uri.match(/^(mongodb(?:\+srv)?:\/\/[^/]+)(?:\/[^?]*)?(\?.*)?$/);

  if (!match) {
    return uri;
  }

  const query = match[2] || `?replicaSet=${REPLICA_SET_NAME}`;
  return `${match[1]}/${databaseName}${query}`;
}

function getMongoUri(databaseName = DEFAULT_DATABASE) {
  const configuredUri = getConfiguredMongoUri();

  if (configuredUri) {
    return replaceDatabase(configuredUri, databaseName);
  }

  return `mongodb://${DEFAULT_REPLICA_HOSTS.join(",")}/${databaseName}?replicaSet=${REPLICA_SET_NAME}`;
}

function getReplicaHosts() {
  const uri = getConfiguredMongoUri() || getMongoUri();
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/([^/]+)/);

  if (!match) {
    return DEFAULT_REPLICA_HOSTS;
  }

  const hosts = match[1]
    .split("@")
    .pop()
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);

  return hosts.length ? hosts : DEFAULT_REPLICA_HOSTS;
}

function getDirectUri(host, databaseName = "admin") {
  return `mongodb://${host}/${databaseName}?directConnection=true`;
}

function getNodeDefinitions() {
  return getReplicaHosts().map((host, index) => ({
    name: `Node ${index + 1}`,
    host,
    port: Number(host.split(":").pop())
  }));
}

function resolveTargetHost(value) {
  const hosts = getReplicaHosts();
  const target = String(value || "").trim().toLowerCase();

  if (!target) {
    return null;
  }

  if (/^\d+$/.test(target)) {
    const nodeNumber = Number(target);

    if (nodeNumber >= 1 && nodeNumber <= hosts.length) {
      return hosts[nodeNumber - 1];
    }

    return hosts.find((host) => host.endsWith(`:${target}`)) || null;
  }

  return hosts.find((host) => host.toLowerCase() === target || host.toLowerCase().endsWith(`:${target}`)) || null;
}

module.exports = {
  DEFAULT_DATABASE,
  REPLICA_SET_NAME,
  getDirectUri,
  getMongoUri,
  getNodeDefinitions,
  getReplicaHosts,
  resolveTargetHost
};
```

## Write Concern

Source: `backend/config/writeConcern.js`

This makes write operations wait for every configured replica node.

```js
const { getReplicaHosts } = require("./replica");

function getReplicaWriteConcern() {
  return {
    w: getReplicaHosts().length,
    wtimeoutMS: 5000
  };
}

module.exports = {
  getReplicaWriteConcern
};
```

## Backend Database Connection

Source: `backend/config/database.js`

```js
const mongoose = require("mongoose");
const { getMongoUri } = require("./replica");
const { getReplicaWriteConcern } = require("./writeConcern");

const MONGO_URI = getMongoUri();
let reconnectTimer = null;

mongoose.set("strictQuery", true);

async function connectDatabase() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      writeConcern: getReplicaWriteConcern()
    });
    console.log("MongoDB replica set connection established");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error("Start the 3 MongoDB replica-set nodes. The backend will retry automatically.");

    if (!reconnectTimer) {
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connectDatabase();
      }, 5000);
    }
  }
}

module.exports = {
  connectDatabase
};
```

## Replica Dashboard Service

Source: `backend/services/databaseService.js`

This code powers the dashboard replica status section and the direct MongoDB verification table.

```js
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
```

## Dashboard Controller

Source: `backend/controllers/databaseController.js`

```js
const databaseService = require("../services/databaseService");
const createHttpError = require("../utils/httpError");

async function getDbStatus(req, res) {
  const status = await databaseService.getReplicaStatus();
  res.json(status);
}

async function checkReplicaProduct(req, res, next) {
  try {
    const productName = String(req.query.productName || "").trim();

    if (!productName) {
      throw createHttpError(400, "Product name is required");
    }

    const result = await databaseService.checkProductAcrossReplicaNodes(productName);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  checkReplicaProduct,
  getDbStatus
};
```

## Routes Used By The Dashboard

Source: `backend/routes/databaseRoutes.js`

```js
router.get("/db-status", databaseController.getDbStatus);
router.get("/replica-product-check", databaseController.checkReplicaProduct);
```

## Initializing The Replica Set

Source: `backend/scripts/initReplicaSet.js`

```js
const mongoose = require("mongoose");
const { REPLICA_SET_NAME, getDirectUri, getReplicaHosts } = require("../config/replica");

const hosts = getReplicaHosts();
const PRIMARY_URI = getDirectUri(hosts[0]);

const config = {
  _id: REPLICA_SET_NAME,
  members: hosts.map((host, index) => ({ _id: index, host }))
};

async function main() {
  const connection = await mongoose.createConnection(PRIMARY_URI, {
    serverSelectionTimeoutMS: 5000
  }).asPromise();

  const admin = connection.db.admin();

  try {
    const hello = await admin.command({ hello: 1 });

    if (hello.setName === REPLICA_SET_NAME) {
      console.log(`${REPLICA_SET_NAME} is already initialized.`);
      await connection.close();
      return;
    }
  } catch (error) {
    if (error.codeName !== "NotYetInitialized") {
      throw error;
    }
  }

  await admin.command({ replSetInitiate: config });
  console.log(`${REPLICA_SET_NAME} initialized successfully.`);
  await connection.close();
}

main().catch(async (error) => {
  console.error("Could not initialize replica set:");
  console.error(error.message);
  process.exit(1);
});
```

## Checking Replica Status From CMD

Source: `backend/scripts/dbStatus.js`

```js
const mongoose = require("mongoose");
const { getMongoUri } = require("../config/replica");

const MONGO_URI = getMongoUri();

async function main() {
  await mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  });

  const status = await mongoose.connection.db.admin().command({ replSetGetStatus: 1 });

  console.log(`\nReplica Set: ${status.set}`);
  console.log("=".repeat(56));
  console.log("HOST".padEnd(24), "ROLE".padEnd(12), "HEALTH");
  console.log("-".repeat(56));

  status.members.forEach((member) => {
    const health = member.health === 1 ? "Healthy" : "Down/Unknown";
    console.log(member.name.padEnd(24), member.stateStr.padEnd(12), health);
  });

  console.log("=".repeat(56));
  console.log("");

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("\nCould not read replica set status:");
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
```

## Reading Data From Every Node

Source: `backend/scripts/showReplicas.js`

```js
const { MongoClient } = require("mongodb");
const { DEFAULT_DATABASE, getDirectUri, getNodeDefinitions } = require("../config/replica");

const nodes = getNodeDefinitions();

async function readNode(node) {
  const uri = `${getDirectUri(node.host, DEFAULT_DATABASE)}&readPreference=secondaryPreferred`;
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

  try {
    await client.connect();

    const admin = client.db("admin");
    const hello = await admin.command({ hello: 1 });
    const products = await client
      .db(DEFAULT_DATABASE)
      .collection("products")
      .find({}, { projection: { productName: 1, category: 1, quantity: 1, status: 1 } })
      .sort({ _id: 1 })
      .limit(5)
      .toArray();

    const role = hello.isWritablePrimary ? "PRIMARY" : hello.secondary ? "SECONDARY" : "UNKNOWN";
    const totalProducts = await client.db(DEFAULT_DATABASE).collection("products").countDocuments();

    console.log(`\n${node.name} - ${node.host}`);
    console.log("-".repeat(60));
    console.log(`Role: ${role}`);
    console.log(`Products count: ${totalProducts}`);
    console.table(
      products.map((product) => ({
        productName: product.productName,
        category: product.category,
        quantity: product.quantity,
        status: product.status
      }))
    );
  } catch (error) {
    console.log(`\n${node.name} - ${node.host}`);
    console.log("-".repeat(60));
    console.log(`Could not read node: ${error.message}`);
  } finally {
    await client.close().catch(() => {});
  }
}

async function main() {
  console.log(`\nReading ${DEFAULT_DATABASE}.products from all replica set nodes`);
  console.log("Showing first 5 products sorted by _id so every node is comparable.");
  console.log("=".repeat(60));

  for (const node of nodes) {
    await readNode(node);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
```

## Switching Primary Node

Source: `backend/scripts/switchPrimary.js`

```js
const mongoose = require("mongoose");
const { getDirectUri, getMongoUri, getReplicaHosts, resolveTargetHost } = require("../config/replica");

const hosts = getReplicaHosts();
const MONGO_URI = getMongoUri("admin");

async function waitForPrimary(targetHost) {
  const deadline = Date.now() + 20000;

  while (Date.now() < deadline) {
    const statuses = [];

    for (const host of hosts) {
      let connection;

      try {
        connection = await mongoose
          .createConnection(getDirectUri(host), {
            serverSelectionTimeoutMS: 3000
          })
          .asPromise();

        const hello = await connection.db.admin().command({ hello: 1 });

        statuses.push({
          host,
          role: hello.isWritablePrimary ? "PRIMARY" : hello.secondary ? "SECONDARY" : "UNKNOWN"
        });
      } catch (error) {
        statuses.push({
          host,
          role: "UNKNOWN"
        });
      } finally {
        await connection?.close().catch(() => {});
      }
    }

    const primary = statuses.find((status) => status.role === "PRIMARY");

    if (primary?.host === targetHost) {
      return statuses;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error("Timed out waiting for the new primary election.");
}

async function main() {
  const targetHost = resolveTargetHost(process.argv[2]);

  if (!targetHost) {
    console.log("Usage: npm run primary -- 1");
    console.log(`Targets: 1-${hosts.length}, port number, or one of: ${hosts.join(", ")}`);
    process.exit(1);
  }

  const connection = await mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000
  });

  const admin = connection.connection.db.admin();
  const hello = await admin.command({ hello: 1 });
  const currentPrimary = hello.primary;
  const { config } = await admin.command({ replSetGetConfig: 1 });

  config.version += 1;
  config.members = config.members.map((member) => ({
    ...member,
    priority: member.host === targetHost ? 3 : 1
  }));

  console.log(`Target primary: ${targetHost}`);
  await admin.command({ replSetReconfig: config });

  if (currentPrimary !== targetHost) {
    try {
      await admin.command({ replSetStepDown: 60 });
    } catch (error) {
      console.log(`Stepdown sent: ${error.message}`);
    }
  }

  await mongoose.disconnect();

  const statuses = await waitForPrimary(targetHost);

  console.log("");
  statuses.forEach((status, index) => {
    console.log(`Node ${index + 1} (${status.host}): ${status.role}`);
  });
}

main().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
```

## Commands To Run

```powershell
cd backend
npm run db:init
npm run db:status
npm run db:replicas
npm run primary -- 1
npm run primary -- 2
npm run primary -- 3
```
