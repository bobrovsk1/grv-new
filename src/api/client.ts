import { ApiResponse, RequestPayload } from './types';

export class ApiError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, options?: { code?: string; status?: number }) {
    super(message);
    this.name = 'ApiError';
    this.code = options?.code;
    this.status = options?.status;
  }
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_API_URL ?? 'https://paitza.com';
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

const normalizePayload = (payload: RequestPayload = {}) => {
  const token = payload.token ?? localStorage.getItem('grv-token') ?? undefined;
  return token ? { ...payload, token } : payload;
};

const parseJson = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const text = await response.text();

  if (!text.trim()) {
    throw new ApiError('Пустой ответ сервера', { code: 'EMPTY_RESPONSE', status: response.status });
  }

  try {
    return JSON.parse(text) as ApiResponse<T>;
  } catch {
    throw new ApiError('Сервер вернул некорректный JSON', {
      code: 'INVALID_JSON',
      status: response.status,
    });
  }
};

export const request = async <T>(methodName: string, payload: RequestPayload = {}): Promise<T> => {
  const body = normalizePayload(payload);

  if (USE_MOCK_API) {
    const { mockRequest } = await import('./mockApi');
    const response = (await mockRequest(methodName, body)) as ApiResponse<T>;
    if (!response) {
      throw new ApiError('Пустой ответ mock API', { code: 'EMPTY_RESPONSE' });
    }
    if (!response.success) {
      throw new ApiError(response.message ?? response.error ?? 'Ошибка mock API', {
        code: response.code,
      });
    }
    return response.data;
  }

  try {
    const response = await fetch(`${API_BASE_URL.replace(/\/$/, '')}/${methodName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (response.status === 401 || response.status === 403) {
      throw new ApiError('Сессия истекла. Войдите заново.', {
        code: 'UNAUTHORIZED',
        status: response.status,
      });
    }

    const data = await parseJson<T>(response);

    if (!response.ok) {
      throw new ApiError(data.success ? 'Ошибка сервера' : data.message ?? data.error ?? 'Ошибка сервера', {
        status: response.status,
      });
    }

    if (!data.success) {
      throw new ApiError(data.message ?? data.error ?? 'Запрос не выполнен', {
        code: data.code,
        status: response.status,
      });
    }

    return data.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError('Нет соединения с API. Проверьте адрес backend или доступность сервера.', {
      code: 'NETWORK_ERROR',
    });
  }
};

export const apiConfig = {
  baseURL: API_BASE_URL,
  useMockApi: USE_MOCK_API,
};
