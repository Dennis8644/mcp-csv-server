const path = require("path");

const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  csvDir: process.env.CSV_DIR
    ? path.resolve(process.env.CSV_DIR)
    : path.join(__dirname, "..", "data"),
};

module.exports = config;
