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
