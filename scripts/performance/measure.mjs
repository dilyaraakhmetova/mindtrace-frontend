import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const [mode, directory, destination] = process.argv.slice(2);
const dist = resolve(directory);
const output = resolve(destination);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : 'playwright');
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const contentTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = join(dist, path.startsWith('/assets/') || path === '/mockServiceWorker.js' ? path : 'index.html');
    try {
        const body = await readFile(file);
        res.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(body);
    } catch {
        res.writeHead(404).end();
    }
});
await mkdir(output, { recursive: true });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const samples = [];

async function reactCommits(page) {
    return page.evaluate(() => performance.getEntriesByType('measure')
        .filter(e => e.name.startsWith('React: Participant rows'))
        .map(e => ({ name: e.name, startTime: e.startTime, duration: e.duration, ...e.detail })));
}

async function traceStart(cdp) {
    await cdp.send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing,loading,disabled-by-default-devtools.timeline', transferMode: 'ReturnAsStream' });
}

async function traceStop(cdp) {
    const end = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
    await cdp.send('Tracing.end');
    const { stream } = await end;
    const chunks = [];
    for (;;) {
        const chunk = await cdp.send('IO.read', { handle: stream });
        chunks.push(Buffer.from(chunk.data, chunk.base64Encoded ? 'base64' : 'utf8'));
        if (chunk.eof) break;
    }
    await cdp.send('IO.close', { handle: stream });
    return Buffer.concat(chunks);
}

try {
    for (let run = 0; run < 6; run++) {
        const traced = run === 5;
        const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        await page.goto(base, { waitUntil: 'networkidle' });
        const loginJS = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
        await page.getByRole('button', { name: 'Sign in', exact: true }).click();
        await page.getByRole('heading', { name: 'Mean recorded score by round' }).waitFor();
        await page.getByText('R5', { exact: true }).first().waitFor();
        await page.waitForLoadState('networkidle');
        const dashboardJS = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
        if (traced) await traceStart(cdp);

        await page.evaluate(() => performance.mark('dataset-navigation'));
        await page.getByRole('link', { name: 'Dataset Explorer' }).click();
        await page.getByTestId('record-count').filter({ hasText: /^2000 matching records$/ }).waitFor();
        const initial = await page.locator('[data-participant-row]').count();
        const mountCommits = await reactCommits(page);
        const search = page.getByRole('textbox', { name: 'Participant ID' });
        await page.evaluate(() => performance.mark('filter-start'));
        await search.fill('MT-1');
        await page.getByTestId('record-count').filter({ hasText: /^1100 matching records$/ }).waitFor();
        const filterCommits = (await reactCommits(page)).slice(mountCommits.length);
        await page.evaluate(() => performance.mark('filter-end'));
        await search.clear();
        await page.getByTestId('record-count').filter({ hasText: /^2000 matching records$/ }).waitFor();
        await page.getByTestId('participant-scroll').evaluate(el => { el.scrollTop = el.scrollHeight; });
        await page.getByRole('button', { name: 'Open MT-2000 trajectory', exact: true }).waitFor();
        const last = await page.locator('[data-participant-row]').count();
        if (traced) {
            const trace = await traceStop(cdp);
            await writeFile(join(output, 'chrome-trace.json.gz'), gzipSync(trace));
            await page.screenshot({ path: join(output, 'dataset-scroll.png') });
            if (mode === 'profiling') {
                await writeFile(join(output, 'react-commits.json'), JSON.stringify({ mountCommits, filterCommits }, null, 2));
            }
            await page.getByRole('button', { name: 'Open MT-2000 trajectory', exact: true }).click();
            await page.getByRole('heading', { name: 'Mental health score' }).waitFor();
            await page.getByRole('link', { name: 'Dataset Explorer' }).click();
            await page.getByRole('button', { name: 'Test error' }).click();
            await page.getByRole('button', { name: 'Retry' }).click();
            await page.getByTestId('record-count').filter({ hasText: /^2000 matching records$/ }).waitFor();
            await page.getByRole('textbox', { name: 'Participant ID' }).fill('nonexistent-id');
            await page.getByTestId('record-count').filter({ hasText: /^0 matching records$/ }).waitFor();
        }
        const gzipBytes = async urls => {
            const files = [...new Set(urls.map(url => new URL(url).pathname).filter(file => /\/assets\/.*\.js$/.test(file)))];
            const sizes = await Promise.all(files.map(async file => gzipSync(await readFile(join(dist, file))).length));
            return { files, bytes: sizes.reduce((a, b) => a + b, 0) };
        };
        if (mode === 'profiling') assert(mountCommits.length && filterCommits.length, 'Expected React profiling timings');
        samples.push({ initialRows: initial, lastRows: last, mountCommits, filterCommits, loginJS: await gzipBytes(loginJS), dashboardJS: await gzipBytes(dashboardJS) });
        await context.close();
        console.log(`${mode} run ${run + 1}: ${initial} mounted rows, ${mountCommits[0]?.duration?.toFixed(2) ?? '—'} ms mount`);
    }
    await writeFile(join(output, 'samples.json'), JSON.stringify({ chrome: browser.version(), cpuThrottling: 4, viewport: '1440×1100', samples }, null, 2));
} finally {
    await browser.close();
    server.close();
}
