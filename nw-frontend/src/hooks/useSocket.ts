import { useEffect, useRef } from 'react';
import { getSocket } from '@/services/socket';
import type { Socket } from 'socket.io-client';
import { useAuth } from './useAuth';

export function useSocket(): Socket | null {
  const socketRef = useRef<Socket | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    socketRef.current = getSocket();

    // Authenticate socket with the current access token
    if (socketRef.current && !socketRef.current.connected) {
      socketRef.current.auth = { token: localStorage.getItem('nw_access_token') };
      socketRef.current.connect();
    }

    socketRef.current?.on('connect', () => {
      console.log('Socket connected:', socketRef.current?.id);
    });

    socketRef.current?.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      // Don't disconnect, keep the connection alive
      // socketRef.current?.disconnect();
    };
  }, [user]);

  return socketRef.current;
}