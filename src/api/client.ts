type FieldError = { field: string; message: string };

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors: FieldError[];

  constructor(status: number, code: string, message: string, errors: FieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  signal?: AbortSignal;
};

function requestUrl(path: string, query: Options['query']) {
  const base =
    typeof window === 'undefined'
      ? process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '')
      : window.location.origin + '/api';
  if (!base) throw new Error('NEXT_PUBLIC_API_BASE_URL을 설정해 주세요.');
  if (!path.startsWith('/') || path.startsWith('//') || /^\/api(?:\/|$)/.test(path)) {
    throw new Error('API 경로는 /api를 제외하고 /로 시작해야 합니다.');
  }
  const url = new URL(base + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value != null) url.searchParams.set(key, String(value));
  }
  return url;
}

function responseError(status: number, data: unknown) {
  const fallback = '요청을 처리하지 못했어요. 다시 시도해 주세요.';
  if (!data || typeof data !== 'object') return new ApiError(status, 'HTTP_ERROR', fallback);
  const code = 'code' in data && typeof data.code === 'string' ? data.code : 'HTTP_ERROR';
  const message = 'message' in data && typeof data.message === 'string' ? data.message : fallback;
  const errors =
    'errors' in data && Array.isArray(data.errors)
      ? data.errors.filter(
          (e): e is FieldError => typeof e?.field === 'string' && typeof e?.message === 'string',
        )
      : [];
  return new ApiError(status, code, message, errors);
}

// 브라우저에서 호출한다. 예: apiRequest<Room>('/rooms/1'), apiRequest<void>(..., { method: 'DELETE' })
export async function apiRequest<T>(path: string, options: Options = {}): Promise<T> {
  const { method = 'GET', query, body, signal } = options;
  const url = requestUrl(path, query);
  const headers = new Headers({ Accept: 'application/json' });
  const payload = JSON.stringify(body);
  if (payload !== undefined) headers.set('Content-Type', 'application/json');
  let response: Response;
  let text: string;
  try {
    response = await fetch(url, {
      method,
      headers,
      signal,
      body: payload,
      credentials: 'include',
      cache: 'no-store',
    });
    text = await response.text();
  } catch (error) {
    if (signal?.aborted || (error instanceof Error && error.name === 'AbortError')) throw error;
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      '서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.',
    );
  }

  if (!text.trim()) {
    if (!response.ok) throw responseError(response.status, null);
    return undefined as T;
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    if (!response.ok) throw responseError(response.status, null);
    throw new ApiError(response.status, 'INVALID_RESPONSE', '서버 응답을 읽을 수 없어요.');
  }
  if (!response.ok) throw responseError(response.status, data);
  return data as T;
}
