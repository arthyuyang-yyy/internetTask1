// 独立临时数据库。--worker-sqlite 在 Node 中验证 Worker 业务和 SQL，不能替代 workerd 验收。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const Database = require('better-sqlite3');
const root = path.resolve(__dirname, '../..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'library-flows-'));
let server, prisma, mf;

async function exercise(label, dispatch, promote) {
  let checks = 0;
  async function call(method, url, body, token, status = 200) {
    const response = await dispatch('/api' + url, { method, headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await response.text();
    assert.equal(response.status, status, `${label} ${method} ${url}: ${text}`);
    checks++;
    return text ? JSON.parse(text) : null;
  }
  await call('GET', '/health');
  const a = await call('POST', '/auth/register', { studentId: 'test-student-a', password: 'test-password' }, null, 201);
  const b = await call('POST', '/auth/register', { studentId: 'test-student-b', password: 'test-password' }, null, 201);
  await call('POST', '/auth/register', { studentId: 'test-student-a', password: 'test-password' }, null, 409);
  await call('POST', '/auth/register', { studentId: 'bad', password: 'short' }, null, 400);
  await call('POST', '/auth/login', { studentId: 'test-student-a', password: 'wrong-password' }, null, 401);
  const login = await call('POST', '/auth/login', { studentId: 'test-student-a', password: 'test-password' });
  assert.equal((await call('GET', '/auth/me', undefined, login.token)).studentId, 'test-student-a');
  await call('GET', '/auth/me', undefined, 'invalid', 401);
  await call('GET', '/borrow-records', undefined, null, 401);
  const books = await call('GET', '/books');
  assert.equal(books.length, 20);
  const book = books.find(x => x.availableStock > 0);
  const copy = book.copies.find(x => x.status === 'available');
  const borrowUrl = `/books/${book.id}/borrow`;
  await call('POST', borrowUrl, { copyCode: copy.code }, null, 401);
  await call('POST', '/books', { title: 'test', author: 'test', stock: 1 }, a.token, 403);
  const loan = await call('POST', borrowUrl, { copyCode: copy.code }, a.token, 201);
  assert.equal((await call('GET', `/books/${book.id}`)).availableStock, book.availableStock - 1);
  await call('POST', borrowUrl, { copyCode: copy.code }, b.token, 409);
  assert.equal((await call('GET', '/borrow-records', undefined, b.token)).length, 0);
  assert.equal((await call('GET', '/borrow-records', undefined, a.token))[0].id, loan.id);
  await call('POST', `/borrow-records/${loan.id}/return`, undefined, b.token, 404);
  await promote('test-student-b');
  assert.equal((await call('GET', '/auth/me', undefined, b.token)).role, 'ADMIN');
  assert.ok((await call('GET', '/borrow-records', undefined, b.token)).some(x => x.id === loan.id));
  await call('POST', `/borrow-records/${loan.id}/return`, undefined, b.token, 404);
  const returned = await call('POST', `/borrow-records/${loan.id}/return`, undefined, a.token);
  assert.equal(returned.status, 'returned');
  assert.ok(returned.returnedAt);
  await call('POST', `/borrow-records/${loan.id}/return`, undefined, a.token, 409);
  assert.equal((await call('GET', `/books/${book.id}`)).availableStock, book.availableStock);
  const second = await call('POST', borrowUrl, { copyCode: copy.code }, a.token, 201);
  await call('POST', `/books/${book.id}/return`, { recordId: second.id }, a.token);
  assert.equal((await call('GET', `/books/${book.id}`)).availableStock, book.availableStock);
  await call('POST', '/auth/login', { studentId: 'demo-reader', password: 'reader123' });
  console.log(`${label}: PASS (${checks} HTTP checks + identity/inventory assertions)`);
}

async function main() {
  process.env.DATABASE_URL = 'file:' + path.join(temp, 'local.db').replaceAll('\\', '/');
  process.env.JWT_SECRET = 'isolated-test-secret-at-least-32-characters';
  const sqlite = new Database(path.join(temp, 'local.db'));
  for (const dir of fs.readdirSync(path.join(root, 'server/prisma/migrations')).sort()) {
    const file = path.join(root, 'server/prisma/migrations', dir, 'migration.sql');
    if (fs.existsSync(file)) sqlite.exec(fs.readFileSync(file, 'utf8'));
  }
  sqlite.close();
  execFileSync(process.execPath, ['prisma/seed.js'], { cwd: path.join(root, 'server'), env: process.env, stdio: 'inherit' });
  const express = require('express');
  const app = express();
  app.use(express.json());
  app.use('/api', require('../src/routes'));
  app.use(require('../src/middleware/errors').errorHandler);
  if (process.argv.includes('--serve')) {
    app.use(express.static(path.join(root, 'web/dist')));
    app.get(/.*/, (_req, res) => res.sendFile(path.join(root, 'web/dist/index.html')));
  }
  prisma = require('../src/db/prisma');
  server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  await exercise('Express/SQLite', (url, options) => fetch(`http://127.0.0.1:${server.address().port}${url}`, options), username => prisma.user.update({ where: { username }, data: { role: 'ADMIN' } }));

  if (process.argv.includes('--worker-sqlite')) {
    const sqlite = new Database(':memory:');
    for (const file of fs.readdirSync(path.join(root, 'cloudflare/migrations')).sort()) sqlite.exec(fs.readFileSync(path.join(root, 'cloudflare/migrations', file), 'utf8'));
    function prepare(sql, args = []) {
      return {
        bind: (...values) => prepare(sql, values),
        first: async () => sqlite.prepare(sql).get(...args) || null,
        all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
        run: async () => {
          const before = sqlite.prepare('SELECT total_changes() AS n').get().n;
          const result = sqlite.prepare(sql).run(...args);
          return { meta: { changes: sqlite.prepare('SELECT total_changes() AS n').get().n - before, last_row_id: Number(result.lastInsertRowid) } };
        },
      };
    }
    const db = { prepare };
    const { pathToFileURL } = require('node:url');
    const worker = (await import(pathToFileURL(path.join(root, 'cloudflare/src/index.js')))).default;
    try {
      await exercise('Worker logic/SQLite (not workerd)', (url, options) => worker.fetch(new Request('http://localhost' + url, options), { DB: db, JWT_SECRET: process.env.JWT_SECRET }), username => db.prepare('UPDATE "User" SET role = ? WHERE username = ?').bind('ADMIN', username).run());
      const credentials = { studentId: 'missing-secret', password: 'test-password' };
      const response = await worker.fetch(new Request('http://localhost/api/auth/register', { method: 'POST', body: JSON.stringify(credentials) }), { DB: db });
      assert.equal(response.status, 503);
      assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM "User" WHERE username = ?').get(credentials.studentId).n, 0);
      const crypto = require('node:crypto');
      const salt = crypto.randomBytes(16);
      const legacyHash = `pbkdf2$210000$${salt.toString('base64url')}$${crypto.pbkdf2Sync('legacy-password', salt, 210000, 32, 'sha256').toString('base64url')}`;
      sqlite.prepare('INSERT INTO "User" (username, passwordHash, role) VALUES (?, ?, ?)').run('legacy-user', legacyHash, 'STUDENT');
      const legacyLogin = await worker.fetch(new Request('http://localhost/api/auth/login', { method: 'POST', body: JSON.stringify({ studentId: 'legacy-user', password: 'legacy-password' }) }), { DB: db, JWT_SECRET: process.env.JWT_SECRET });
      assert.equal(legacyLogin.status, 200);
      console.log('Worker regressions: PASS (missing secret leaves no account; legacy password remains valid)');
    } finally { sqlite.close(); }
    if (process.argv.includes('--serve')) {
      console.log(`Browser test URL: http://127.0.0.1:${server.address().port}`);
      await new Promise(resolve => { process.once('SIGINT', resolve); process.once('SIGTERM', resolve); });
    }
    return;
  }
  const { Miniflare, convertV4MiniflareOptions } = require('../../cloudflare/node_modules/miniflare');
  const options = { modules: true, scriptPath: path.join(root, 'cloudflare/src/index.js'), compatibilityDate: '2026-12-07', d1Databases: { DB: 'test-db' }, bindings: { JWT_SECRET: process.env.JWT_SECRET } };
  mf = new Miniflare(convertV4MiniflareOptions ? convertV4MiniflareOptions(options) : options);
  const db = await mf.getD1Database('DB');
  for (const file of fs.readdirSync(path.join(root, 'cloudflare/migrations')).sort()) {
    const triggers = [];
    const sql = fs.readFileSync(path.join(root, 'cloudflare/migrations', file), 'utf8').replace(/^CREATE TRIGGER[\s\S]*?^END;/gm, text => { triggers.push(text); return ''; });
    for (const statement of sql.split(';').filter(x => x.trim())) await db.prepare(statement).run();
    for (const trigger of triggers) await db.prepare(trigger).run();
  }
  await exercise('Worker/D1', (url, options) => mf.dispatchFetch('http://localhost' + url, options), username => db.prepare('UPDATE "User" SET role = ? WHERE username = ?').bind('ADMIN', username).run());
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  if (prisma) await prisma.$disconnect();
  if (mf) await mf.dispose();
  const resolvedTemp = path.resolve(temp);
  assert.equal(path.dirname(resolvedTemp), path.resolve(os.tmpdir()));
  assert.ok(path.basename(resolvedTemp).startsWith('library-flows-'));
  fs.rmSync(resolvedTemp, { recursive: true, force: true });
});
