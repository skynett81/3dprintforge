// websocket-permissions.test.js — log and MQTT-debug subscriptions carry the
// same data as admin-only REST endpoints, so they need the same permission.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import WebSocket from 'ws';
import { config } from '../../server/config.js';
import { createSession, hashPassword } from '../../server/auth.js';
import { WebSocketHub } from '../../server/websocket-hub.js';

describe('WebSocket debug subscriptions', () => {
  let server, hub, port, savedAuth;

  before(async () => {
    savedAuth = config.auth;
    config.auth = { enabled: true, password: hashPassword('test-password') };
    server = createServer();
    hub = new WebSocketHub(server);
    server.on('upgrade', (req, socket, head) => hub.handleUpgrade(req, socket, head));
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    port = server.address().port;
  });

  after(async () => {
    hub.close();
    config.auth = savedAuth;
    await new Promise(r => server.close(r));
  });

  // Subscribes with the given permissions and returns every message received
  // up to a marker that is broadcast after the debug traffic.
  async function messagesFor(permissions) {
    const token = createSession({ username: 'u', permissions });
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?token=${token}`);
    const got = [];
    const done = new Promise((resolve, reject) => {
      ws.on('error', reject);
      ws.on('message', raw => {
        const m = JSON.parse(raw.toString());
        got.push(m.type);
        if (m.type === 'marker') resolve();
      });
    });
    await new Promise(r => ws.on('open', r));
    ws.send(JSON.stringify({ type: 'subscribe_mqtt_debug' }));
    ws.send(JSON.stringify({ type: 'subscribe_logs' }));
    const pong = new Promise(r => ws.once('pong', r));
    ws.ping();
    await pong; // both subscriptions have been handled
    hub.broadcastMqttDebug('serial', 'in', 'topic', 'payload');
    hub._logListener({ ts: 0, level: 'info', prefix: 'x', msg: 'y' });
    for (const c of hub.clients) c.send(JSON.stringify({ type: 'marker' }));
    await done;
    ws.close();
    return got;
  }

  it('a viewer receives neither', async () => {
    const got = await messagesFor(['view', 'controls']);
    assert.ok(!got.includes('mqtt_debug'));
    assert.ok(!got.includes('log_entry'));
    assert.ok(got.includes('error'));
  });

  it('an administrator receives both', async () => {
    const got = await messagesFor(['*']);
    assert.ok(got.includes('mqtt_debug'));
    assert.ok(got.includes('log_entry'));
  });
});
