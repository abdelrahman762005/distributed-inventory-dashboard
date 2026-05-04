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
