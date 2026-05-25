type RequestOptions = {
  token?: string;
  headers?: Record<string, string>;
};

type QueryParams = Record<string, string | number | boolean | undefined>;

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://paitza.com';

const buildUrl = (path: string, query?: QueryParams): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl = `${API_BASE_URL}${normalizedPath}`;

  if (!query) {
    return baseUrl;
  }

  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();

  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
};

const buildHeaders = (options?: RequestOptions): HeadersInit => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers ?? {}),
  };

  if (options?.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  return headers;
};

const parseResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'message' in data
        ? String(data.message)
        : `API request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
};

export const api = {
  async get<T>(path: string, query?: QueryParams, options?: RequestOptions): Promise<T> {
    const response = await fetch(buildUrl(path, query), {
      method: 'GET',
      headers: buildHeaders(options),
    });

    return parseResponse<T>(response);
  },

  async post<TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: RequestOptions
  ): Promise<TResponse> {
    const response = await fetch(buildUrl(path), {
      method: 'POST',
      headers: buildHeaders(options),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    return parseResponse<TResponse>(response);
  },
};
