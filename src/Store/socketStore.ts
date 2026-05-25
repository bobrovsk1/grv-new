import { useCallback, useEffect } from 'react';
import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

type SocketStoreState = {
  connected: boolean;
  socket: Socket | null;
  setConnected: (value: boolean) => void;
  setSocket: (socket: Socket | null) => void;
  createSocket: (url?: string) => Socket;
  reset: () => void;
};

type UseSocketOptions = {
  url?: string;
  autoConnect?: boolean;
};

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'https://paitza.com';

const makeSocket = (url: string) => io(url, { autoConnect: false });

export const useSocketStore = create<SocketStoreState>((set) => ({
  connected: false,
  socket: makeSocket(SOCKET_URL),
  setConnected: (value) => set({ connected: value }),
  setSocket: (socket) => set({ socket }),
  createSocket: (url) => {
    const nextSocket = makeSocket(url ?? SOCKET_URL);
    set({ socket: nextSocket });
    return nextSocket;
  },
  reset: () => set({ connected: false }),
}));

export const useSocket = (options?: UseSocketOptions) => {
  const connected = useSocketStore((state) => state.connected);
  const socket = useSocketStore((state) => state.socket);
  const setConnected = useSocketStore((state) => state.setConnected);
  const setSocket = useSocketStore((state) => state.setSocket);
  const createSocket = useSocketStore((state) => state.createSocket);
  const reset = useSocketStore((state) => state.reset);

  const connect = useCallback(() => {
    if (socket?.connected) {
      return socket;
    }

    const nextSocket = socket ?? createSocket(options?.url);

    setSocket(nextSocket);
    nextSocket.connect();
    return nextSocket;
  }, [createSocket, options?.url, setSocket, socket]);

  const disconnect = useCallback(() => {
    if (!socket) {
      reset();
      return;
    }

    socket.disconnect();
    reset();
  }, [reset, socket]);

  const emit = useCallback(
    (event: string, ...args: unknown[]) => {
      socket?.emit(event, ...args);
    },
    [socket]
  );

  const on = useCallback(
    (event: string, handler: (...args: unknown[]) => void) => {
      socket?.on(event, handler);
      return () => socket?.off(event, handler);
    },
    [socket]
  );

  const off = useCallback(
    (event: string, handler?: (...args: unknown[]) => void) => {
      if (!socket) {
        return;
      }

      if (handler) {
        socket.off(event, handler);
        return;
      }

      socket.off(event);
    },
    [socket]
  );

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    setConnected(socket.connected);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, [setConnected, socket]);

  useEffect(() => {
    if (!options?.autoConnect) {
      return;
    }

    connect();
  }, [connect, options?.autoConnect]);

  return {
    connected,
    socket,
    connect,
    disconnect,
    emit,
    on,
    off,
  };
};
