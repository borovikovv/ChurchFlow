import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { clearAuthCookies } from '@/auth/auth-cookies';
import { CLIENT_IP_HEADER } from '@/api/client';
import { serverEnv } from '@/env/server';

export async function proxyApiRequest(path: string, init: RequestInit = {}): Promise<NextResponse> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  const clientIp = (await headers()).get(CLIENT_IP_HEADER);

  try {
    const response = await sendApiRequest(path, init, cookieHeader, clientIp);

    return apiResponse(response, { clearAuthCookies: response.status === 401 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'API request failed';
    return NextResponse.json(
      { ok: false, error: { code: 'API_UNREACHABLE', message } },
      { status: 502 },
    );
  }
}

async function sendApiRequest(
  path: string,
  init: RequestInit,
  cookieHeader: string,
  clientIp: string | null,
): Promise<Response> {
  const requestHeaders = new Headers(init.headers);
  requestHeaders.set('accept', requestHeaders.get('accept') ?? 'application/json');
  requestHeaders.set('cookie', cookieHeader);
  if (clientIp) requestHeaders.set(CLIENT_IP_HEADER, clientIp);

  return fetch(`${serverEnv.API_INTERNAL_URL}${path}`, {
    ...init,
    headers: requestHeaders,
    cache: 'no-store',
  });
}

async function apiResponse(
  apiResponse: Response,
  options: { clearAuthCookies?: boolean } = {},
): Promise<NextResponse> {
  const body = await apiResponse.text();
  const response = new NextResponse(body, {
    status: apiResponse.status,
    headers: {
      'content-type': apiResponse.headers.get('content-type') ?? 'application/json',
    },
  });

  if (options.clearAuthCookies) {
    clearAuthCookies(response);
  }

  return response;
}
