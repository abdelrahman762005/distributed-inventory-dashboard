const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { connectDatabase } = require("./config/database");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");

const app = express();
const PORT = process.env.PORT || 5000;

// Shared app middleware.
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true
  })
);
app.use(express.json());

// Simple health route used to confirm that the API is running.
app.get("/", (req, res) => {
  res.send("Distributed Inventory Management API is running");
});

// Feature routes are composed in routes/index.js.
app.use("/", routes);

// These must stay after routes so they catch unknown routes and route errors.
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Distributed Inventory Management API listening on port ${PORT}`);
  connectDatabase();
});
