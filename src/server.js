require('dotenv').config();
const { createServer } = require('node:http');
const app = require('./app');
const prisma = require('./config/prisma');
const { initSocket } = require('./socket');

const PORT = process.env.PORT || 3000;

const httpServer = createServer(app);

const io = initSocket(httpServer);
app.set('io', io);

const start = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Connected to database');

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server: http://localhost:${PORT}`);
      console.log(`📚 API docs: http://localhost:${PORT}/api-docs`);
      console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start:', err);
    process.exit(1);
  }
};

start();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});