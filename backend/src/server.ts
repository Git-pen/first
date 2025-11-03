import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import config from './config/env.js';
import logger from './lib/logger.js';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [config.frontendUrl, 'http://localhost:3000'],
    credentials: true
  }
});

io.on('connection', (socket) => {
  logger.info({ id: socket.id }, 'Socket connected');

  socket.on('cart:join', (userId: string) => {
    socket.join(`cart:${userId}`);
  });

  socket.on('disconnect', () => {
    logger.info({ id: socket.id }, 'Socket disconnected');
  });
});

app.set('io', io);

server.listen(config.port, () => {
  logger.info(`NovaCart backend running on port ${config.port}`);
});

export type NovaCartSocket = Server;
export { io };
