// src/server.js
const config = require("./config");
const createApp = require("./app");

const app = createApp();
const port = config.port;

app.listen(port, () => {
  console.log(`CSV API server listening on port ${port} (env: ${config.env})`);
  console.log(`CSV directory: ${config.dir}`);
});
