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
