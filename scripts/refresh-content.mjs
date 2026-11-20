import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import robotsParser from 'robots-parser';
import sharp from 'sharp';
import { CONTENT_SOURCES, imageUrl, listingEntries, matchesSource, parseArticle, sitemapEntries, tcsUrl, validateFeed } from './content-source.mjs';

const AGENT = 'TCS-Design-Content-Refresh/1.0';
const OUTPUT = new URL('../src/data/feeds/', import.meta.url);
const MEDIA = new URL('../public/assets/feeds/', import.meta.url);
const FOUR_DAYS = 4 * 24 * 60 * 60 * 1000;
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_ARTICLES = 200;

export function refreshIsDue(feeds, now = Date.now()) {
  return feeds.length !== CONTENT_SOURCES.length || feeds.some(feed => {
    const refreshed = Date.parse(feed.refreshedAt);
    return !Number.isFinite(refreshed) || now - refreshed >= FOUR_DAYS;
  });
}

async function readExisting() {
  try {
    return await Promise.all(CONTENT_SOURCES.map(async source => validateFeed(JSON.parse(await readFile(new URL(`${source.key}.json`, OUTPUT), 'utf8')), source)));
  } catch { return []; }
}

async function responseBytes(response, limit = MAX_BYTES) {
  if (Number(response.headers.get('content-length')) > limit) throw new Error(`Content response exceeds size limit: ${response.url}`);
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) throw new Error(`Content response exceeds size limit: ${response.url}`);
      chunks.push(value);
    }
  } finally { await reader.cancel(); }
  return Buffer.concat(chunks);
}

async function makeFetcher() {
  let lastRequest = 0;
  let robots;
  async function get(url, redirects = 0, asImage = false) {
    const normalized = asImage ? imageUrl(url, 'https://www.tcs.com') : tcsUrl(url);
    if (!normalized || redirects > 3) throw new Error('Refusing an invalid content URL or redirect');
    if (new URL(normalized).hostname !== 'www.tcs.com') throw new Error('Image delivery host requires an explicitly supported robots policy');
    if (robots && robots.isAllowed(normalized, AGENT) === false) throw new Error(`Robots policy disallows ${normalized}`);
    const spacing = Math.max(300, (robots?.getCrawlDelay(AGENT) ?? 0) * 1000);
    await delay(Math.max(0, lastRequest + spacing - Date.now()));
    lastRequest = Date.now();
    const response = await fetch(normalized, {
      signal: AbortSignal.timeout(20000),
      redirect: 'manual',
      headers: { 'User-Agent': AGENT, Accept: 'text/html,application/xml,text/xml,text/plain' },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      await response.body?.cancel();
      return get(new URL(location, normalized).href, redirects + 1, asImage);
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`HTTP ${response.status} for ${normalized}`);
    }
    const type = response.headers.get('content-type')?.split(';')[0];
    if (asImage && !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(type)) {
      await response.body?.cancel();
      throw new Error('Image source did not return a supported raster image');
    }
    const bytes = await responseBytes(response, asImage ? 32 * 1024 * 1024 : MAX_BYTES);
    return asImage ? { bytes, type } : bytes.toString('utf8');
  }
  robots = robotsParser('https://www.tcs.com/robots.txt', await get('https://www.tcs.com/robots.txt'));
  return Object.assign(get, { image: url => get(url, 0, true) });
}

async function collectFeed(source, entries, get, refreshedAt) {
  const candidates = entries.filter(entry => matchesSource(entry.url, source));
  const known = new Map(candidates.map(entry => [entry.url, entry]));
  const listing = await get(source.listing);
  const listed = listingEntries(listing, source);
  const order = [...listed.map(url => known.get(url) ?? { url, modifiedAt: null }), ...candidates.sort((first, second) => (second.modifiedAt ?? '').localeCompare(first.modifiedAt ?? ''))];
  const visited = new Set();
  const articles = new Map();
  let inspected = 0;
  let stoppedAtBoundary = false;
  const newest = () => [...articles.values()].sort((first, second) => second.recencyDate.localeCompare(first.recencyDate) || first.href.localeCompare(second.href));
  for (const candidate of order) {
    if (visited.has(candidate.url)) continue;
    if (!listed.includes(candidate.url) && articles.size >= 10 && candidate.modifiedAt && candidate.modifiedAt < newest()[9].recencyDate) {
      stoppedAtBoundary = true;
      break;
    }
    if (inspected >= MAX_ARTICLES) throw new Error(`${source.key} exceeded the bounded article scan before establishing recency`);
    visited.add(candidate.url);
    inspected += 1;
    let html;
    try {
      html = await get(candidate.url);
    } catch (error) {
      if (!/HTTP (404|410) /.test(error.message)) throw error;
      console.warn(`${source.key}: removed source page ${candidate.url}`);
      continue;
    }
    try {
      const item = parseArticle(html, candidate, source);
      articles.set(item.href, item);
    } catch (error) {
      console.warn(`${source.key}: skipped ${candidate.url}: ${error.message}`);
    }
    if (inspected % 10 === 0) console.log(`${source.key}: inspected ${inspected} public articles`);
  }
  const feed = {
    schemaVersion: 1,
    type: source.type,
    source: source.listing,
    refreshedAt,
    discovery: { sitemap: 'https://www.tcs.com/sitemap.xml', candidates: candidates.length, inspected, stoppedAtBoundary },
    items: newest().slice(0, 10),
  };
  validateFeed(feed, source);
  console.log(`${source.key}: validated ten items, newest ${feed.items[0].recencyDate}`);
  return feed;
}

export async function refreshContent({ ifDue = false, dryRun = false } = {}) {
  const existing = await readExisting();
  if (ifDue && !refreshIsDue(existing)) {
    console.log('Content is current; the four-day refresh is not due.');
    return;
  }
  const get = await makeFetcher();
  const entries = sitemapEntries(await get('https://www.tcs.com/sitemap.xml'));
  const refreshedAt = new Date().toISOString();
  const feeds = [];
  for (const source of CONTENT_SOURCES) feeds.push(await collectFeed(source, entries, get, refreshedAt));
  const media = new Map();
  for (const feed of feeds) {
    for (const item of feed.items) {
      const sourceImage = item.image;
      if (!media.has(sourceImage)) {
        const downloaded = await get.image(sourceImage);
        if (!downloaded.bytes.length) throw new Error('Image source is empty');
        const bytes = await sharp(downloaded.bytes, { limitInputPixels: 80000000 }).rotate().resize({ width: 1200, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
        const filename = `${createHash('sha256').update(bytes).digest('hex').slice(0, 24)}.webp`;
        media.set(sourceImage, { bytes, filename });
      }
      item.sourceImage = sourceImage;
      item.image = `/assets/feeds/${media.get(sourceImage).filename}`;
    }
  }
  feeds.forEach((feed, index) => validateFeed(feed, CONTENT_SOURCES[index]));
  if (dryRun) {
    console.log('Dry run passed; no feed files changed.');
    return feeds;
  }
  await mkdir(OUTPUT, { recursive: true });
  await mkdir(MEDIA, { recursive: true });
  for (const { bytes, filename } of media.values()) await writeFile(new URL(filename, MEDIA), bytes);
  for (const [index, feed] of feeds.entries()) await writeFile(new URL(`${CONTENT_SOURCES[index].key}.json`, OUTPUT), `${JSON.stringify(feed, null, 2)}\n`);
  const retained = new Set([...media.values()].map(item => item.filename));
  for (const filename of await readdir(MEDIA)) {
    if (/^[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(filename) && !retained.has(filename)) await unlink(new URL(filename, MEDIA));
  }
  console.log(`Saved all ${feeds.length} validated feeds.`);
  return feeds;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  refreshContent({ ifDue: process.argv.includes('--if-due'), dryRun: process.argv.includes('--dry-run') }).catch(error => {
    console.error(`Content refresh failed; existing feeds were not replaced: ${error.message}`);
    process.exitCode = 1;
  });
}