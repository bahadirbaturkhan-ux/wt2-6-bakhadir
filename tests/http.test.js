const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const net = require('node:net');

test('HTTP routes, persistence, concurrent writes and error handling', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'travel-a1-test-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  // Use the actual Express project and isolate only its mutable history file.
  const socket = net.createServer();
  await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  const child = spawn(process.execPath, ['server.js'], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(port), HISTORY_FILE: path.join(dir, 'data', 'history.json') }, stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => { child.stdout.once('data', resolve); child.once('error', reject); child.once('exit', code => reject(new Error(`Server exited ${code}`))); });
  const base = `http://127.0.0.1:${port}`;
  const query = 'distance=500&consumption=8&fuelPrice=250&passengers=2&tolls=1000';
  let r = await fetch(base + '/'); assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/html/);
  r = await fetch(base + '/style.css'); assert.match(r.headers.get('content-type'), /text\/css/);
  r = await fetch(base + '/api/calculate?' + query); assert.equal((await r.json()).result.totalCostKzt, 11000);
  r = await fetch(base + '/calculate', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: query }); assert.equal(r.status, 200);
  r = await fetch(base + '/calculate', { method: 'POST', body: 'distance=&consumption=x&fuelPrice=1&passengers=2&tolls=0' }); assert.equal(r.status, 400); const html = await r.text(); assert.match(html, /distance-error/); assert.match(html, /consumption-error/); assert.match(html, /value="2"/);
  r = await fetch(base + '/calculate', { method: 'POST', body: 'x'.repeat(11000) }); assert.equal(r.status, 413);
  r = await fetch(base + '/api/calculate?distance='); assert.equal(r.status, 400); assert.equal((await r.json()).error, 'ValidationError');
  r = await fetch(base + '/api/history?limit=0'); assert.equal(r.status, 400);
  r = await fetch(base + '/missing'); assert.equal(r.status, 404);
  r = await fetch(base + '/api/history', { method: 'POST' }); assert.equal(r.status, 405); assert.match(r.headers.get('allow'), /GET/);
  const concurrent = await Promise.all(Array.from({ length: 20 }, () => fetch(base + '/api/calculate?' + query))); assert.ok(concurrent.every(x => x.status === 200));
  r = await fetch(base + '/api/history?limit=100'); assert.equal((await r.json()).length, 22);
  r = await fetch(base + '/api/history.csv'); assert.match(r.headers.get('content-type'), /text\/csv/);
  r = await fetch(base + '/api/history', { method: 'DELETE' }); assert.equal(r.status, 204); assert.equal(await r.text(), '');
  await fs.writeFile(path.join(dir, 'data', 'history.json'), '{broken');
  r = await fetch(base + '/api/history'); assert.equal(r.status, 500); assert.deepEqual(await r.json(), { error: 'InternalServerError' });
});
