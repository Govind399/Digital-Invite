type WishesEnvironment = {
  WEDDING_WISHES_SCRIPT_URL?: string;
};

type PagesRequestContext = {
  request: Request;
  env: WishesEnvironment;
};

type AppsScriptResult = {
  success?: unknown;
  requestId?: unknown;
  message?: unknown;
};

const PUBLIC_FAILURE = 'Unable to deliver your wedding wish. Please try again later.';
const REQUEST_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const APPS_SCRIPT_HOST = 'script.google.com';
const APPS_SCRIPT_RESPONSE_HOST = 'script.googleusercontent.com';
const UPSTREAM_TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 3;

function jsonResponse(status: number, requestId: string | null, success: boolean, message: string): Response {
  return new Response(JSON.stringify({ success, requestId, message }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function validScriptUrl(value: string | undefined): URL | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (
      url.protocol !== 'https:' ||
      url.hostname !== APPS_SCRIPT_HOST ||
      !/^\/macros\/s\/[^/]+\/exec\/?$/.test(url.pathname)
    ) return null;
    return url;
  } catch {
    return null;
  }
}

async function postToAppsScript(endpoint: URL, body: URLSearchParams, signal: AbortSignal): Promise<Response> {
  let url = endpoint;
  let method: 'GET' | 'POST' = 'POST';
  let requestBody: URLSearchParams | undefined = body;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    const response = await fetch(url, {
      method,
      headers: method === 'POST'
        ? { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', Accept: 'application/json' }
        : { Accept: 'application/json' },
      body: requestBody,
      redirect: 'manual',
      signal,
    });

    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    if (redirects === MAX_REDIRECTS) throw new Error('Too many upstream redirects');

    const location = response.headers.get('Location');
    if (!location) throw new Error('Upstream redirect did not include a location');

    const nextUrl = new URL(location, url);
    if (nextUrl.protocol !== 'https:') throw new Error('Unsafe upstream redirect');

    if ([301, 302, 303].includes(response.status)) {
      if (nextUrl.hostname !== APPS_SCRIPT_RESPONSE_HOST) throw new Error('Unexpected Apps Script response host');
      method = 'GET';
      requestBody = undefined;
    } else {
      if (![APPS_SCRIPT_HOST, APPS_SCRIPT_RESPONSE_HOST].includes(nextUrl.hostname)) {
        throw new Error('Unexpected Apps Script redirect host');
      }
      // 307/308 preserve the original POST method and form body.
    }

    url = nextUrl;
  }

  throw new Error('Too many upstream redirects');
}

export async function onRequest({ request, env }: PagesRequestContext): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse(405, null, false, 'Method not allowed.');
  }

  const contentType = request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return jsonResponse(415, null, false, 'A JSON request is required.');
  }

  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > 16_384) {
    return jsonResponse(413, null, false, 'The request is too large.');
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse(400, null, false, 'The request could not be read.');
  }
  if (new TextEncoder().encode(rawText).byteLength > 16_384) {
    return jsonResponse(413, null, false, 'The request is too large.');
  }

  let raw: unknown;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return jsonResponse(400, null, false, 'The request could not be read.');
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return jsonResponse(400, null, false, 'The request is invalid.');
  }

  const input = raw as Record<string, unknown>;
  const requestId = typeof input.requestId === 'string' ? input.requestId.trim() : '';
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const website = typeof input.website === 'string' ? input.website : null;

  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return jsonResponse(400, null, false, 'The request is invalid.');
  }
  if (!name || name.length > 100 || !message || message.length > 2000 || website === null) {
    return jsonResponse(400, requestId, false, 'Please check the name and wish fields.');
  }
  if (website.trim()) {
    return jsonResponse(400, requestId, false, PUBLIC_FAILURE);
  }

  const endpoint = validScriptUrl(env.WEDDING_WISHES_SCRIPT_URL);
  if (!endpoint) {
    return jsonResponse(503, requestId, false, PUBLIC_FAILURE);
  }

  const formBody = new URLSearchParams({
    requestId,
    name,
    email: '',
    message,
    website: '',
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await postToAppsScript(endpoint, formBody, controller.signal);
    let result: AppsScriptResult;
    try {
      result = await upstream.json() as AppsScriptResult;
    } catch {
      return jsonResponse(502, requestId, false, PUBLIC_FAILURE);
    }

    if (!upstream.ok) {
      return jsonResponse(upstream.status === 429 ? 429 : 502, requestId, false, PUBLIC_FAILURE);
    }
    if (
      result.success !== true ||
      result.requestId !== requestId ||
      typeof result.message !== 'string' ||
      !result.message.trim()
    ) {
      return jsonResponse(502, requestId, false, PUBLIC_FAILURE);
    }

    return jsonResponse(200, requestId, true, 'Wedding wish delivered successfully.');
  } catch (error) {
    const timedOut = controller.signal.aborted || (error instanceof DOMException && error.name === 'AbortError');
    return jsonResponse(timedOut ? 504 : 502, requestId, false, PUBLIC_FAILURE);
  } finally {
    clearTimeout(timeout);
  }
}
