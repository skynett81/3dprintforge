// sensitive-data-exposure.test.js — end-to-end through handleApiRequest:
// what a read-only user can see when an admin works on the same server.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { setupTestDb } from '../test-helper.js';
import { config } from '../../server/config.js';
import { createSession, getSessionUser, hashPassword, validateApiKey, generateApiKey } from '../../server/auth.js';
import { addApiKey } from '../../server/database.js';
import { createLogger, onLog, offLog } from '../../server/logger.js';
import { handleApiRequest, setApiBroadcast } from '../../server/api-routes.js';

describe('sensitive data stays with administrators', () => {
  let server, base, savedAuth, user;
  const broadcasts = [];

  const call = async (as, path, method = 'GET', body) => {
    user = as;
    const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    return { status: res.status, text: await res.text() };
  };
  const admin = { permissions: ['*'] };
  const viewer = { permissions: ['view'] };

  before(async () => {
    setupTestDb();
    savedAuth = config.auth;
    config.auth = { enabled: true, password: hashPassword('test-password') };
    setApiBroadcast((type, data) => broadcasts.push(JSON.stringify({ type, data })));
    server = createServer((req, res) => { req._user = user; handleApiRequest(req, res); });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    config.auth = savedAuth;
    setApiBroadcast(null);
    await new Promise(r => server.close(r));
  });

  it('printer credentials are neither broadcast nor listed', async () => {
    const r = await call(admin, '/api/printers', 'POST', { id: 'p1', name: 'P1', ip: '192.0.2.9', type: 'prusalink', accessCode: 'SECRET-a', password: 'SECRET-b', prusaConnectToken: 'SECRET-c', apiKey: 'SECRET-d' });
    assert.ok(r.status < 300, r.text);
    const meta = broadcasts.filter(b => b.includes('printer_meta_update'));
    assert.ok(meta.length > 0 && meta[0].includes('P1'));
    assert.ok(!broadcasts.join().includes('SECRET'));
    assert.ok(!broadcasts.join().includes('192.0.2.9'));
    assert.ok(!(await call(viewer, '/api/printers')).text.includes('SECRET'));
  });

  it('customer details and invoices are hidden from viewers', async () => {
    const { id } = JSON.parse((await call(admin, '/api/projects', 'POST', { name: 'Order', client_name: 'PRIVATE' })).text);
    await call(admin, `/api/projects/${id}`, 'PUT', { customer_name: 'PRIVATE', customer_email: 'PRIVATE@example.test', deadline: '2020-01-01' });
    await call(admin, `/api/projects/${id}/invoices`, 'POST', { customer_name: 'PRIVATE', total: 10 });
    for (const path of ['/api/projects', '/api/projects/overdue', '/api/projects/dashboard', `/api/projects/${id}`, `/api/projects/${id}/details`]) {
      const r = await call(viewer, path);
      assert.equal(r.status, 200, path);
      assert.ok(!r.text.includes('PRIVATE'), path);
    }
    assert.ok((await call(admin, `/api/projects/${id}/details`)).text.includes('PRIVATE'));
    assert.equal((await call(viewer, `/api/projects/${id}/invoices`)).status, 403);
    assert.equal((await call(viewer, '/api/invoices/1/html')).status, 403);
    assert.equal((await call(viewer, `/api/projects/${id}/cost-summary`)).status, 200);
  });

  it('passwords in URLs never reach the log', () => {
    const seen = [];
    const listener = e => seen.push(JSON.stringify(e));
    onLog(listener);
    createLogger('t').warn('failed rtsps://bblp:SECRET@192.0.2.1:322/live', 'mqtt://u:SECRET@host');
    offLog(listener);
    assert.ok(seen[0].includes('bblp:***@192.0.2.1'));
    assert.ok(!seen[0].includes('SECRET'));

    onLog(listener);
    const log = createLogger('t');
    log.warn('a mqtt://u:SE/CRET@h:1883/x');
    log.warn('b mqtt://u:SE@CRET@h');
    log.warn('c http://host:8080?mail=a@b.no and http://host:80/p@q');
    offLog(listener);
    assert.ok(seen[1].includes('mqtt://u:***@h:1883/x'));
    assert.ok(seen[2].includes('mqtt://u:***@h'));
    assert.ok(!/SE|CRET/.test(seen[1] + seen[2]));
    assert.ok(seen[3].includes('http://host:8080?mail=a@b.no and http://host:80/p@q'));
  });

  it('a user without a role is read-only', () => {
    assert.deepEqual(getSessionUser(createSession({ id: 1, username: 'x', permissions: null })).permissions, ['view']);
    assert.deepEqual(getSessionUser(createSession('legacy')).permissions, ['*']);
  });

  it('API keys work in both documented headers', () => {
    const { key, hash, prefix } = generateApiKey();
    addApiKey({ name: 'k', key_hash: hash, key_prefix: prefix, permissions: ['view'] });
    assert.ok(validateApiKey({ headers: { authorization: `Bearer ${key}` } }));
    assert.ok(validateApiKey({ headers: { 'x-api-key': key } }));
    assert.equal(validateApiKey({ headers: { 'x-api-key': 'wrong' } }), null);
    assert.equal(validateApiKey({ headers: {} }), null);
  });
});
