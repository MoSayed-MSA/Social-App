import mongoose from "mongoose";
import { createApp } from "./app.js";
import http from "node:http";

const app = createApp();
const server = http.createServer(app);

server.listen(3000, () => {
  console.log("Server is running on port 3000");
});

async function shutdown() {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);