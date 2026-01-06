const express = require("express");
const config = require("./src/config.js");
const CsvDatabase = require("./src/csvDatabase");
const createRoutes = require("./src/routes");

const app = express();
app.use(express.json());

const db = new CsvDatabase(config.csvDir);
db.loadAllTables();

app.use("/", createRoutes(db));

app.listen(config.port, () => {
  console.log(`CSV API server listening on port ${config.port}`);
  console.log(`CSV directory: ${config.csvDir}`);
});
