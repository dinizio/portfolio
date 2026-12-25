import { expect, test, spyOn } from 'bun:test';
import { onRequestError } from '../src/instrumentation';
import { checkSite } from './uptime.mjs';

const request = { path: '/blog/private?token=secret', method: 'GET', headers: { cookie: 'private' } };
const context = { routePath: '/blog/[id]', routeType: 'render', routerKind: 'App Router' };

test('should log only safe context when a request fails', () => {
  const log = spyOn(console, 'error').mockImplementation(() => {});
  try {
    onRequestError(Object.assign(new Error('private'), { digest: '123' }), request, context);
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0]).toHaveLength(1);
    expect(JSON.parse(log.mock.calls[0][0])).toEqual({
      event: 'portfolio.request_error', route: '/blog/[id]', type: 'render', digest: '123',
    });
  } finally { log.mockRestore(); }
});

test('should omit arbitrary digests and tolerate a broken log sink', () => {
  const log = spyOn(console, 'error').mockImplementation(() => {});
  try {
    onRequestError({ digest: 'private' }, request, context);
    expect(JSON.parse(log.mock.calls[0][0])).not.toHaveProperty('digest');
    log.mockImplementation(() => { throw new Error('unavailable'); });
    expect(() => onRequestError(null, request, context)).not.toThrow();
  } finally { log.mockRestore(); }
});

const origin = new URL('https://example.org');
const home = '<h1>Mateo Aleman’s Blog</h1><article><a href="/blog/id">Post</a></article>';
const about = '<h1>About Mateo Aleman</h1>';

test('should probe both pages and recover from a transient outage', async () => {
  const calls = [];
  await checkSite(origin, async (url, options) => {
    calls.push(url.pathname);
    expect(options.redirect).toBe('error');
    expect(options.signal).toBeInstanceOf(AbortSignal);
    if (calls.length === 1) throw new Error('temporary');
    return new Response(url.pathname === '/' ? home : about);
  }, 0);
  expect(calls).toEqual(['/', '/', '/about']);
});

for (const [name, status, body] of [['unavailable', 503, home], ['empty shell', 200, '<h1>Mateo Aleman’s Blog</h1>'], ['wrong site', 200, 'private']]) {
  test(`should fail after two attempts when home returns ${name}`, async () => {
    let attempts = 0;
    await expect(checkSite(origin, async () => {
      attempts++;
      return new Response(body, { status });
    }, 0)).rejects.toThrow('Failed / ');
    expect(attempts).toBe(2);
  });
}

test('should fail if about serves the homepage', async () => {
  await expect(checkSite(origin, async () => new Response(home), 0)).rejects.toThrow('Failed /about ');
});

test('should reject missing or insecure origins before fetching', async () => {
  for (const url of [undefined, new URL('http://example.org')]) {
    await expect(checkSite(url)).rejects.toThrow('SITE_URL');
  }
});
