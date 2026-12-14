#!/usr/bin/env node
/**
 * Crawls every URL in the live sitemap and reports what Search Console would later flag:
 * non-200 / redirect, noindex, a canonical pointing elsewhere, a repeated <title>,
 * and job pages whose JobPosting data misses postalCode or maxValue.
 *   node scripts/seo-check.mjs [https://govtcareeralerts.com]
 * Exits 1 when something is wrong, so the scheduled GitHub workflow fails and emails the owner.
 */
const SITE = (process.argv[2] || 'https://govtcareeralerts.com').replace(/\/+$/, '');

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(60_000) });
      if (res.status >= 500 && attempt < 3) throw new Error(`status ${res.status}`);
      return { status: res.status, body: await res.text() };
    } catch (error) {
      if (attempt >= 3) return { status: 0, body: String(error) };
      await new Promise((r) => setTimeout(r, 5_000 * attempt));
    }
  }
}

const sitemap = await get(`${SITE}/sitemap.xml`);
const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urls.length) {
  console.error(`sitemap.xml has no URLs (status ${sitemap.status})`);
  process.exit(1);
}

const problems = [];
const titles = new Map();
const strip = (u) => u.replace(/\/+$/, '');

let next = 0;
async function worker() {
  while (next < urls.length) {
    const url = urls[next++];
    const { status, body } = await get(url);
    const flag = (what) => problems.push(`${what}: ${url}`);
    if (status !== 200) { flag(`status ${status}`); continue; }
    if (/<meta name="robots" content="[^"]*noindex/i.test(body)) flag('noindex page listed in sitemap');
    const canonical = body.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    if (!canonical) flag('no canonical');
    else if (strip(canonical) !== strip(url)) flag(`canonical points to ${canonical}`);
    const title = body.match(/<title>([^<]*)<\/title>/i)?.[1];
    if (title) titles.set(title, [...(titles.get(title) || []), url]);
    if (url.includes('/jobs/') && body.includes('"@type":"JobPosting"')) {
      if (!body.includes('"postalCode"')) flag('JobPosting without postalCode');
      if (body.includes('"baseSalary"') && !body.includes('"maxValue"')) flag('JobPosting salary without maxValue');
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));

for (const [title, list] of titles) {
  if (list.length > 1) problems.push(`same title on ${list.length} pages (duplicate job?) "${title}": ${list.join(' , ')}`);
}

console.log(`Checked ${urls.length} URLs, ${problems.length} problem(s).`);
for (const p of problems.sort()) console.log(` - ${p}`);
process.exit(problems.length ? 1 : 0);
