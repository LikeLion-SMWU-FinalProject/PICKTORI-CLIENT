import type { NextRequest } from 'next/server';

// 브라우저는 같은 출처의 /api만 호출한다. 백엔드에는 해당 방의 세션만 전달한다.
async function proxy(request: NextRequest) {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '');
  const { pathname, search } = request.nextUrl;
  if (!base) return Response.json({ message: 'API 주소가 설정되지 않았어요.' }, { status: 503 });
  if (!/^\/api\/(rooms|shared-results)(\/|$)/.test(pathname))
    return new Response(null, { status: 404 });
  const origin = request.headers.get('origin');
  if (
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    (origin && origin !== request.nextUrl.protocol + '//' + request.headers.get('host'))
  ) {
    return new Response(null, { status: 403 });
  }
  const headers = new Headers({ Accept: 'application/json' });
  const roomId = pathname.match(/^\/api\/rooms\/(\d+)(?:\/|$)/)?.[1];
  if (roomId) {
    const session = request.cookies.get('member_token_' + roomId);
    if (session) headers.set('Cookie', session.name + '=' + encodeURIComponent(session.value));
  }
  const body =
    request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.text();
  if (body) headers.set('Content-Type', 'application/json');
  try {
    const upstream = await fetch(base + pathname.slice(4) + search, {
      method: request.method,
      headers,
      body: body || undefined,
      cache: 'no-store',
      redirect: 'error',
      signal: request.signal,
    });
    const responseHeaders = new Headers({
      'Cache-Control': 'private, no-store',
      'Content-Type': 'application/json',
    });
    for (const cookie of upstream.headers.getSetCookie()) {
      if (/^member_token_\d+=/.test(cookie))
        responseHeaders.append('Set-Cookie', cookie.replace(/SameSite=None/i, 'SameSite=Lax'));
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json(
      { message: '서버에 연결하지 못했어요. 다시 시도해 주세요.' },
      { status: 502 },
    );
  }
}
export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE };
