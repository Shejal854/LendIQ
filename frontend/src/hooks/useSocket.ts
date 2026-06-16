import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function useSocket(events: Record<string, (data: any) => void> = {}) {
  useEffect(() => {
    if (!socket) socket = io('http://localhost:5000', { transports: ['websocket'] });
    Object.entries(events).forEach(([e, h]) => socket!.on(e, h));
    return () => { Object.entries(events).forEach(([e, h]) => socket!.off(e, h)); };
  }, []);
}
