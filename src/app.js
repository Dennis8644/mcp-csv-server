// src/app.js
const express = require("express");
const config = require("./config");
const CsvDatabase = require("./db/csvDatabase");
const createRoutes = require("./routes");

function createApp() {
  const app = express();

  app.use(express.json());

  const db = new CsvDatabase(config.dir);
  db.loadAllTables();

  app.use("/", createRoutes(db));

  // 404-Fallback
  app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Standard-Error-Handler
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

module.exports = createApp;
