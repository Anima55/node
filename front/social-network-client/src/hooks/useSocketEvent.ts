import { useEffect } from 'react';
import { socket } from '@/services/socket';

export function useSocketEvent<T>(event: string, handler: (payload: T) => void) {
  useEffect(() => {
    const listener = (payload: T) => handler(payload);
    socket.on(event, listener);
    return () => {
      socket.off(event, listener);
    };
  }, [event, handler]);
}