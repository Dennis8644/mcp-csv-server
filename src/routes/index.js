// src/routes/routes.js
const express = require("express");

/**
 * Build the router for the CSV API.
 * @param {CsvDatabase} db
 * @returns {express.Router}
 */
function createRoutes(db) {
  const router = express.Router();

  // Health check
  router.get("/health", (req, res) => {
    res.json({
      status: "ok",
      tables: db.listTables().map((t) => t.name),
    });
  });

  router.get("/tables", (req, res) => {
    const tables = db.listTables();
    res.json(
      tables.map((t) => ({
        name: t.name,
        columns: t.columns,
        rowCount: t.rowCount,
      }))
    );
  });

  router.get("/tables/:table", (req, res) => {
    const tableName = req.params.table;
    const limit = req.query.limit;
    try {
      const result = db.query({
        tableName: tableName,
        filter: null,
        select: null,
        limit: limit,
      });
      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(404).json({ error: err.message });
    }
  });

  router.post("/query", (req, res) => {
    const { table, filter, select, limit } = req.body || {};

    if (!table) {
      return res
        .status(400)
        .json({ error: "Field 'table' is required in request body" });
    }

    try {
      const result = db.query({
        tableName: table,
        filter,
        select,
        limit,
      });
      res.json(result);
    } catch (err) {
      console.error(err);
      res.status(404).json({ error: err.message });
    }
  });

  return router;
}

module.exports = createRoutes;
