const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

class CsvDatabase {
  constructor(csvDir) {
    this.csvDir = csvDir;
    this.tables = {}; // { [tableName]: { columns: string[], rows: object[] } }
  }

  loadAllTables() {
    if (!fs.existsSync(this.csvDir)) {
      console.warn(`CSV directory does not exist: ${this.csvDir}`);
      return;
    }

    const files = fs
      .readdirSync(this.csvDir)
      .filter((name) => name.toLowerCase().endsWith(".csv"));

    files.forEach((fileName) => {
      const fullPath = path.join(this.csvDir, fileName);
      const fileContent = fs.readFileSync(fullPath, "utf8");

      const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      const tableName = path.basename(fileName, path.extname(fileName));
      const columns = records.length > 0 ? Object.keys(records[0]) : [];

      this.tables[tableName] = {
        columns,
        rows: records,
      };

      console.log(`Loaded table '${tableName}' (${records.length} rows)`);
    });

    console.log("Available tables:", Object.keys(this.tables));
  }

  listTables() {
    return Object.entries(this.tables).map(([name, table]) => ({
      name,
      columns: table.columns,
      rowCount: table.rows.length,
    }));
  }

  getTable(name) {
    return this.tables[name] || null;
  }

  /**
   * Simple filter/query:
   *  - tableName: string
   *  - filter: { [column]: value }
   *  - select: string[] (columns to return)
   *  - limit: number
   */
  query({ tableName, filter = {}, select = [], limit }) {
    const table = this.getTable(tableName);
    if (!table) {
      throw new Error(`Table '${tableName}' not found`);
    }

    let rows = table.rows;

    // Apply equality filter
    if (filter && typeof filter === "object") {
      rows = rows.filter((row) => {
        return Object.entries(filter).every(([key, value]) => {
          if (!(key in row)) return false;
          return String(row[key]) === String(value);
        });
      });
    }

    // Project selected columns
    if (Array.isArray(select) && select.length > 0) {
      rows = rows.map((row) => {
        const projected = {};
        select.forEach((col) => {
          projected[col] = row[col];
        });
        return projected;
      });
    }

    const numericLimit = Number(limit);
    const maxRows =
      Number.isFinite(numericLimit) && numericLimit > 0 ? numericLimit : 100;
    const sliced = rows.slice(0, maxRows);

    return {
      table: tableName,
      columns: table.columns,
      count: sliced.length,
      rows: sliced,
    };
  }
}

module.exports = CsvDatabase;
