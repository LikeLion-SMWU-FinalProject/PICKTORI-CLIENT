import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server.js';
import { GET, POST } from '../src/app/api/[...path]/route.ts';

process.env.NEXT_PUBLIC_API_BASE_URL = 'https://backend.example/api/';
const origin = 'https://app.example';
function request(path, method = 'GET', source = origin) {
  return new NextRequest(origin + '/api/' + path, {
    method,
    headers: {
      host: 'app.example',
      origin: source,
      cookie: 'member_token_1=first; member_token_2=second; unrelated=other',
    },
  });
}

test('방 생성 응답에서 방 인증 쿠키만 같은 사이트에 저장한다', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://backend.example/api/rooms');
    assert.equal(options.headers.has('cookie'), false);
    return new Response('{}', {
      status: 201,
      headers: [
        ['Set-Cookie', 'member_token_3=test; Path=/api; Secure; HttpOnly; SameSite=None'],
        ['Set-Cookie', 'unrelated=other'],
      ],
    });
  });
  const response = await POST(request('rooms', 'POST'));
  assert.equal(response.status, 201);
  assert.deepEqual(response.headers.getSetCookie(), [
    'member_token_3=test; Path=/api; Secure; HttpOnly; SameSite=Lax',
  ]);
});

test('현재 방의 쿠키와 검색어만 전달하고 공개 조회에는 세션을 보내지 않는다', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  await GET(request('rooms/2/places/search?query=cafe&page=2'));
  await GET(request('shared-results/example'));
  const [url, options] = mock.mock.calls[0].arguments;
  assert.equal(url, 'https://backend.example/api/rooms/2/places/search?query=cafe&page=2');
  assert.equal(options.headers.get('cookie'), 'member_token_2=second');
  assert.equal(mock.mock.calls[1].arguments[1].headers.has('cookie'), false);
});

test('다른 사이트의 요청과 지원 범위 밖의 경로는 전달하지 않는다', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  assert.equal((await POST(request('rooms', 'POST', 'https://other.example'))).status, 403);
  assert.equal((await GET(request('other'))).status, 404);
  assert.equal(mock.mock.callCount(), 0);
});
