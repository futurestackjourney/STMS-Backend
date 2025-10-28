// server.ts
import *as http from "http";
import { Server } from "socket.io";
import app from "./app";
import { env } from "./config/env";

import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 min
  max: 100, // 100 requests per minute
});

app.use("/api", limiter)
const PORT = env.PORT ? Number(env.PORT) : 5050;

if (isNaN(PORT)) {
  console.error("Invalid PORT number in env!");
  process.exit(1);
}

// Create HTTP server with Express app
const server = http.createServer(app);

// Setup socket.io
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // your frontend URL
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Socket.io connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Export io so controllers can use it
export { io };

// Start server
server.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});





// // server.ts

// import app from "./app";
// import { env } from "./config/env";


// const PORT = env.PORT ? Number(env.PORT) : 3000;

// if (isNaN(PORT)) {
//   console.error("Invalid PORT number in env!");
//   process.exit(1);
// }

// app.listen(PORT, () => {
//   console.log(`API running on http://localhost:${PORT}`);
// });

