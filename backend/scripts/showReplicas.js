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
