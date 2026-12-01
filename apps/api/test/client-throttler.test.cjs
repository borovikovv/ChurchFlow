const assert = require('node:assert/strict');
const test = require('node:test');
const { Reflector } = require('@nestjs/core');
const { Throttle } = require('@nestjs/throttler');
const { ClientThrottlerGuard } = require('../dist/common/guards/client-throttler.guard.js');
const { clientIpFromRequest } = require('../dist/common/auth/client-ip.js');

class Routes {
  limited() {}
  open() {}
}
Throttle({ default: { limit: 1, ttl: 60_000 } })(
  Routes.prototype,
  'limited',
  Object.getOwnPropertyDescriptor(Routes.prototype, 'limited'),
);

function createGuard() {
  const hits = new Map();
  const storage = {
    increment: async (key, ttl, limit) => {
      const totalHits = (hits.get(key) ?? 0) + 1;
      hits.set(key, totalHits);
      return { totalHits, timeToExpire: ttl, isBlocked: totalHits > limit, timeToBlockExpire: 0 };
    },
  };
  const guard = new ClientThrottlerGuard(
    [{ name: 'default', ttl: 60_000, limit: 120 }],
    storage,
    new Reflector(),
  );
  return guard;
}

function context(handler, headers = {}, ip = '10.0.0.1') {
  const request = { headers, ip };
  const response = { header: () => {}, setHeader: () => {} };
  return {
    getType: () => 'http',
    getHandler: () => handler,
    getClass: () => Routes,
    switchToHttp: () => ({ getRequest: () => request, getResponse: () => response }),
  };
}

test('a declared limit is enforced per visitor address', async () => {
  const guard = createGuard();
  await guard.onModuleInit();
  const limited = Routes.prototype.limited;

  assert.equal(
    await guard.canActivate(context(limited, { 'cf-connecting-ip': '203.0.113.7' })),
    true,
  );
  await assert.rejects(
    guard.canActivate(context(limited, { 'cf-connecting-ip': '203.0.113.7' })),
    /Too Many Requests/,
  );
  // Another visitor behind the same web app container keeps their own budget.
  assert.equal(
    await guard.canActivate(context(limited, { 'cf-connecting-ip': '203.0.113.8' })),
    true,
  );
});

test('routes without a declared limit are not throttled at all', async () => {
  const guard = createGuard();
  await guard.onModuleInit();

  for (let index = 0; index < 200; index += 1) {
    assert.equal(await guard.canActivate(context(Routes.prototype.open)), true);
  }
});

test('the visitor address comes from Cloudflare and nothing else', () => {
  assert.equal(
    clientIpFromRequest({ headers: { 'cf-connecting-ip': ' 2001:db8::1 ' }, ip: '10.0.0.1' }),
    '2001:db8::1',
  );
  assert.equal(
    clientIpFromRequest({ headers: { 'cf-connecting-ip': 'not-an-ip' }, ip: '10.0.0.1' }),
    '10.0.0.1',
  );
  assert.equal(
    clientIpFromRequest({ headers: { 'x-forwarded-for': '198.51.100.1' }, ip: '10.0.0.1' }),
    '10.0.0.1',
  );
});
