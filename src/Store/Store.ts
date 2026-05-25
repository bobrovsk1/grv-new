import { create } from 'zustand';
import { Socket } from 'socket.io-client';
import { useSocketStore } from './socketStore';

export type Cargo = Record<string, unknown>;

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  account?: number;
  agreements?: Record<string, unknown>;
  description?: string;
  gender?: string;
  image?: string;
  ratings?: Record<string, unknown>;
  seller?: string;
  user_type?: 0 | 1 | number;
  [key: string]: unknown;
};

type AuthState = {
  auth: boolean;
  user: AuthUser | null;
  token: string | null;
  cargos: Cargo[];
  setAuth: (value: boolean) => void;
  setCargos: (cargos: Cargo[]) => void;
  initCargosListener: () => void;
  setAuthData: (payload: { user: AuthUser; token: string }) => void;
  logout: () => void;
};

const subscribedCargosSockets = new WeakSet<Socket>();

const normalizeCargos = (payload: unknown): Cargo[] => {
  if (Array.isArray(payload)) {
    return payload.filter((item): item is Cargo => typeof item === 'object' && item !== null);
  }

  if (typeof payload === 'object' && payload !== null) {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.data)) {
      return record.data.filter((item): item is Cargo => typeof item === 'object' && item !== null);
    }
  }

  return [];
};

export const useAuthStore = create<AuthState>((set) => ({
  auth: false,
  user: null,
  token: null,
  cargos: [],
  setAuth: (value) => set({ auth: value }),
  setCargos: (cargos) => set({ cargos }),
  initCargosListener: () => {
    const { socket } = useSocketStore.getState();

    if (!socket) {
      return;
    }

    if (subscribedCargosSockets.has(socket)) {
      return;
    }

    const handleGetCargos = (payload: unknown) => {
      set({ cargos: normalizeCargos(payload) });
      console.log('[socket] get_cargos:', payload);
    };

    socket.on('get_cargos', handleGetCargos);
    subscribedCargosSockets.add(socket);
  },
  setAuthData: ({ user, token }) =>
    set({
      auth: Boolean(token),
      user,
      token,
    }),
  logout: () =>
    {
      const { socket, reset } = useSocketStore.getState();
      socket?.disconnect();
      reset();

      set({
        auth: false,
        user: null,
        token: null,
        cargos: [],
      });
    },
}));
