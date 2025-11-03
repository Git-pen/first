import { io, type Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/api$/, '') || 'http://localhost:4000';
let socket: Socket | null = null;

export function getSocket(token?: string) {
  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      auth: token ? { token } : undefined
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
