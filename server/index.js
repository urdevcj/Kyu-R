import http from 'http';
import app from './app.js';
import { initSocket, closeSocketRedisClients } from './socket/index.js';

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);
server.headersTimeout = 15_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 50;
server.maxRequestsPerSocket = 1000;

let io = null;
let shuttingDown = false;

async function startServer() {
  io = await initSocket(server);

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

server.on('error', async (error) => {
  console.error('Server error:', error.message);
  await closeSocketRedisClients();
  process.exit(1);
});

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}; shutting down gracefully.`);

  const forceExit = setTimeout(() => {
    console.error('Graceful shutdown timed out.');
    process.exit(1);
  }, 10000);
  forceExit.unref();

  if (!io) {
    await closeSocketRedisClients();
    clearTimeout(forceExit);
    process.exit(0);
    return;
  }

  io.close(async () => {
    await closeSocketRedisClients();
    clearTimeout(forceExit);
    process.exit(0);
  });
}

startServer().catch(async (error) => {
  console.error('Server startup failed:', error?.message ?? error);
  await closeSocketRedisClients();
  process.exit(1);
});

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
