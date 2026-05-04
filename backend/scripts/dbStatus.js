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
