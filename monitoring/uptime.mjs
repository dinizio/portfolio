import { getSiteUrl } from '../src/lib/site-url.ts';

const pages = [
  ['/', ['Mateo Aleman', 'href="/blog/']],
  ['/about', ['About Mateo Aleman']],
];

export async function checkSite(origin, request = fetch, retryDelay = 5000) {
  if (origin?.protocol !== 'https:') throw new Error('Set SITE_URL to the public HTTPS origin');

  for (const [path, markers] of pages) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      let failure;
      try {
        const response = await request(new URL(path, origin), {
          redirect: 'error', signal: AbortSignal.timeout(10000),
        });
        if (response.status === 200) {
          const body = await response.text();
          if (markers.every(marker => body.includes(marker))) break;
          failure = 'missing expected content';
        } else {
          failure = `HTTP ${response.status}`;
          await response.body?.cancel();
        }
      } catch {
        failure = 'network, timeout or redirect';
      }
      if (attempt === 2) throw new Error(`Failed ${path} after two attempts: ${failure}`);
      await Bun.sleep(retryDelay);
    }
  }
}

if (import.meta.main) {
  await checkSite(getSiteUrl());
  console.log('Portfolio homepage and about page passed');
}
