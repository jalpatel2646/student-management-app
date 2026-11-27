import { API_BASE_URL, API_HOST } from './apiConfig';

const REQUEST_TIMEOUT_MS = 15000;

let authToken = null;
let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, { status = 0, errors = [], cause } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.cause = cause;
  }
}

export function setAuthToken(token) {
  authToken = token || null;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler || null;
}

export function describeApiError(error) {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }

  if (Array.isArray(error.errors) && error.errors.length > 0) {
    return [error.message, ...error.errors].filter(Boolean).join(' ');
  }

  return error.message || 'Something went wrong. Please try again.';
}

export function buildQuery(params) {
  const pairs = [];

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }

    pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }

  return pairs.length > 0 ? `?${pairs.join('&')}` : '';
}

export async function apiRequest(
  path,
  {
    method = 'GET',
    body,
    auth = true,
    signal,
  } = {},
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = { Accept: 'application/json' };
  const requestToken = auth ? authToken : null;

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (requestToken) {
    headers.Authorization = `Bearer ${requestToken}`;
  }

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    let payload = null;

    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { message: text };
      }
    }

    if (!response.ok) {
      const error = new ApiError(
        payload?.message || `Request failed with status ${response.status}.`,
        {
          status: response.status,
          errors: Array.isArray(payload?.errors) ? payload.errors : [],
        },
      );

      if (response.status === 401 && requestToken && unauthorizedHandler) {
        unauthorizedHandler(error);
      }

      throw error;
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new ApiError('The request timed out. Please try again.', {
        cause: error,
      });
    }

    throw new ApiError(
      `Unable to reach the API at ${API_HOST}. Check the API URL and network connection.`,
      { cause: error },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
