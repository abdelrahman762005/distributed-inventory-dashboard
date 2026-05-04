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
