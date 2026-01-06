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

  // List all tables
  router.get("/tables", (req, res) => {
    res.json(db.listTables());
  });

  // Table metadata + preview
  router.get("/tables/:name", (req, res) => {
    const tableName = req.params.name;
    const table = db.getTable(tableName);

    if (!table) {
      return res.status(404).json({ error: `Table '${tableName}' not found` });
    }

    const limit = parseInt(req.query.limit || "10", 10);

    res.json({
      name: tableName,
      columns: table.columns,
      rowCount: table.rows.length,
      preview: table.rows.slice(0, limit),
    });
  });

  // Simple query endpoint
  // POST /query
  // Body example:
  // {
  //   "table": "customers",
  //   "filters": { "country": "DE" },
  //   "select": ["id", "name"],
  //   "limit": 50
  // }
  router.post("/query", (req, res) => {
    const { table, filters, select, limit } = req.body || {};

    if (!table) {
      return res.status(400).json({ error: "Field 'table' is required." });
    }

    try {
      const result = db.query({
        tableName: table,
        filters,
        select,
        limit,
      });
      return res.json(result);
    } catch (err) {
      console.error(err);
      return res.status(404).json({ error: err.message });
    }
  });

  return router;
}

module.exports = createRoutes;
