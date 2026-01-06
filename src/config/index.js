// src/config/config.js
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
  dir: process.env.CSV_DIR
    ? path.resolve(process.env.CSV_DIR)
    : path.join(__dirname, "..", "..", "data"),
};

module.exports = config;
