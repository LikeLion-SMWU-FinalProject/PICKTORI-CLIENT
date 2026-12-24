// node --experimental-strip-types --test tests/api-client.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError, apiRequest } from '../src/api/client.ts';

process.env.NEXT_PUBLIC_API_BASE_URL = 'https://example.test/api/';

test('검색어와 0, false를 보존하고 쿠키를 포함한다', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.pathname, '/api/rooms/1/places/search');
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      q: '성수 & 카페',
      page: '0',
      all: 'false',
    });
    assert.equal(options.credentials, 'include');
    assert.equal(options.headers.has('Content-Type'), false);
    return Response.json([{ id: 1 }]);
  });
  const query = { q: '성수 & 카페', page: 0, all: false, skip: null };
  assert.deepEqual(await apiRequest('/rooms/1/places/search', { query }), [{ id: 1 }]);
  await assert.rejects(apiRequest('/api/rooms'), /경로/);
});

test('JSON 요청 및 본문 없는 성공 응답을 처리한다', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    assert.equal(options.method, 'PATCH');
    assert.equal(options.headers.get('Content-Type'), 'application/json');
    assert.deepEqual(JSON.parse(options.body), { name: '새 이름' });
    return new Response(null, { status: 204 });
  });
  assert.equal(
    await apiRequest('/rooms/1/name', { method: 'PATCH', body: { name: '새 이름' } }),
    undefined,
  );
});

test('상태 코드, 서버 오류와 필드 오류를 보존한다', async (t) => {
  const error = {
    code: 'INVALID_INPUT',
    message: '입력 오류',
    errors: [{ field: 'name', message: '필수' }],
  };
  t.mock.method(globalThis, 'fetch', async () => Response.json(error, { status: 400 }));
  await assert.rejects(apiRequest('/rooms'), { name: 'ApiError', status: 400, ...error });
});

test('잘못된 JSON, 서버 오류, 연결 실패 및 검색 취소를 구분한다', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response('<html>'));
  await assert.rejects(apiRequest('/rooms'), { code: 'INVALID_RESPONSE' });
  mock.mock.mockImplementation(async () => new Response('Gateway error', { status: 502 }));
  await assert.rejects(apiRequest('/rooms'), { code: 'HTTP_ERROR', status: 502 });
  mock.mock.mockImplementation(async () => {
    throw new TypeError('offline');
  });
  await assert.rejects(
    apiRequest('/rooms'),
    (e) => e instanceof ApiError && e.code === 'NETWORK_ERROR',
  );
  const signal = AbortSignal.abort();
  mock.mock.mockImplementation(async () => {
    throw signal.reason;
  });
  await assert.rejects(apiRequest('/rooms', { signal }), { name: 'AbortError' });
});
