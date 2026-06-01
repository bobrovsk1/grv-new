import { AuthUser } from './Store';
import { useSocketStore } from './socketStore';

type RegistrationPayload = {
  phone: string;
  [key: string]: unknown;
};

type CheckPhonePayload = {
  phone: string;
  type: 0 | 1;
};

type CheckSmsPayload = {
  phone: string;
  code: string;
};

type SavePasswordPayload = {
  token: string;
  password: string;
};

type RestorePasswordPayload = {
  phone: string;
  code: string;
  password: string;
};

type AuthorizationPayload = {
  phone: string;
  password: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const getMessage = (value: unknown, fallback: string): string => {
  if (!isRecord(value)) {
    return fallback;
  }

  const candidates = [value.message, value.error, value.msg];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate;
    }
  }

  return fallback;
};

const ensureConnectedSocket = async () => {
  const { socket, createSocket } = useSocketStore.getState();
  const currentSocket = socket ?? createSocket();

  if (currentSocket.connected) {
    return currentSocket;
  }

  await new Promise<void>((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error('Socket connection timeout'));
    }, 10000);

    const cleanup = () => {
      window.clearTimeout(timeoutId);
      currentSocket.off('connect', handleConnect);
      currentSocket.off('connect_error', handleError);
    };

    const handleConnect = () => {
      cleanup();
      resolve();
    };

    const handleError = (error: unknown) => {
      cleanup();
      reject(
        error instanceof Error
          ? error
          : new Error(getMessage(error, 'Socket connection failed'))
      );
    };

    currentSocket.on('connect', handleConnect);
    currentSocket.on('connect_error', handleError);
    currentSocket.connect();
  });

  return currentSocket;
};

const requestSocket = async <TResponse>(
  event: string,
  payload: Record<string, unknown>,
  timeout = 10000
): Promise<TResponse> => {
  const socket = await ensureConnectedSocket();

  const response = await new Promise<TResponse>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      socket.off(event, handleEventResponse);
      window.clearTimeout(timeoutId);
    };

    const resolveOnce = (data: TResponse) => {
      if (settled) {
        return;
      }

      settled = true;
      cleanup();
      resolve(data);
    };

    const rejectOnce = (error: unknown) => {
      if (settled) {
        return;
      }

      settled = true;
      cleanup();
      reject(error instanceof Error ? error : new Error(getMessage(error, `Request "${event}" failed`)));
    };

    const handleEventResponse = (data: TResponse) => {
      resolveOnce(data);
    };

    const timeoutId = window.setTimeout(() => {
      rejectOnce(new Error(`Request "${event}" timeout`));
    }, timeout);

    socket.once(event, handleEventResponse);
    socket.timeout(timeout).emit(event, payload, (error: unknown, data: TResponse) => {
      if (error) {
        rejectOnce(error);
        return;
      }
      resolveOnce(data);
    });
  });

  if (isRecord(response) && (response.status === false || response.success === false)) {
    throw new Error(getMessage(response, `Request "${event}" failed`));
  }

  return response;
};

const requestSocketOnce = async <TResponse>(
  event: string,
  payload: Record<string, unknown>,
  timeout = 10000
): Promise<TResponse> => {
  const socket = await ensureConnectedSocket();

  const response = await new Promise<TResponse>((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      socket.off(event, handleResponse);
      reject(new Error(`Request "${event}" timeout`));
    }, timeout);

    const handleResponse = (data: TResponse) => {
      window.clearTimeout(timeoutId);
      resolve(data);
    };

    socket.once(event, handleResponse);
    socket.emit(event, payload);
  });

  if (isRecord(response) && (response.status === false || response.success === false)) {
    throw new Error(getMessage(response, `Request "${event}" failed`));
  }

  return response;
};

const pickToken = (response: unknown): string | null => {
  if (!isRecord(response)) {
    return null;
  }

  const directToken = response.token;
  if (typeof directToken === 'string' && directToken.trim()) {
    return directToken;
  }

  if (isRecord(response.data) && typeof response.data.token === 'string') {
    return response.data.token;
  }

  return null;
};

const pickUser = (response: unknown): AuthUser | null => {
  if (!isRecord(response)) {
    return null;
  }

  const source = isRecord(response.data)
    ? response.data
    : isRecord(response.user)
      ? response.user
      : response;

  const { token: _token, ...rawUser } = source;

  const idValue = rawUser.id ?? rawUser._id;
  const id = idValue !== undefined ? String(idValue) : '';
  const name = typeof rawUser.name === 'string' ? rawUser.name : '';
  const email = typeof rawUser.email === 'string' ? rawUser.email : '';
  const phone = typeof rawUser.phone === 'string' ? rawUser.phone : '';

  if (!id && !phone && !email) {
    return null;
  }

  return {
    ...rawUser,
    id,
    name,
    email,
    phone,
  };
};

export const socketAuth = {
  authorization: async (payload: AuthorizationPayload) => {
    const response = await requestSocketOnce<unknown>('authorization', payload);
    const token = pickToken(response);
    const user = pickUser(response);

    if (!token || !user) {
      throw new Error('Authorization response is missing token or user');
    }

    return { user, token, raw: response };
  },

  checkRegistration: (payload: RegistrationPayload) =>
    requestSocket<unknown>('check_registration', payload),

  checkPhone: (payload: CheckPhonePayload) => requestSocket<unknown>('check_phone', payload),

  checkSms: (payload: CheckSmsPayload) => requestSocket<unknown>('check_sms', payload),

  savePassword: (payload: SavePasswordPayload) =>
    requestSocket<unknown>('save_password', payload),

  restorePassword: (payload: RestorePasswordPayload) =>
    requestSocket<unknown>('restore_password', payload),
};
