// route-permissions.test.js — locks in the authorization level required
// per API route (getRoutePermission). Guards against the class of bug
// where a blanket "GET -> view" rule leaks admin-only reads (API keys,
// user PII, full-DB backups, channel/store secrets) to low-privilege
// 'view' users.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getRoutePermission, filterSettingsForUser, redactProject, redactCloudTask, _getApiDocs } from '../../server/api-routes.js';

describe('getRoutePermission — sensitive reads require admin', () => {
  const adminReads = [
    ['GET', '/api/keys'],
    ['GET', '/api/keys/3'],
    ['GET', '/api/users'],
    ['GET', '/api/roles'],
    ['GET', '/api/backup/list'],
    ['GET', '/api/backup/download'],
    ['GET', '/api/webhooks'],
    ['GET', '/api/remote-nodes'],
    ['GET', '/api/notifications/config'],
    ['GET', '/api/ecommerce/configs'],
    ['GET', '/api/auth/config'],
    ['GET', '/api/auth/totp/setup'],
    ['GET', '/api/network/settings'],
    ['GET', '/api/discovery/scan'],
    ['GET', '/api/bambu-cloud/status'],
    ['GET', '/api/bambu-cloud/profile'],
    ['GET', '/api/bambu-cloud/messages'],
    ['GET', '/api/bambu-cloud/projects'],
    ['GET', '/api/bambu-cloud/project/1'],
    ['GET', '/api/bambu-cloud/files'],
    ['GET', '/api/bambu-cloud/upload-url'],
    ['GET', '/api/bambu-cloud/video-url'],
    ['GET', '/api/mqtt-debug/p1'],
    ['GET', '/api/settings/export'],
    ['GET', '/api/octoprint/settings'],
    ['GET', '/api/octoprint/users'],
    ['GET', '/api/analytics/sessions'],
    ['GET', '/api/crm/customers'],
    ['GET', '/api/invoices/1'],
    ['GET', '/api/invoices/1/html'],
    ['GET', '/api/projects/1/invoices'],
    ['GET', '/api/ecommerce/fees'],
    ['GET', '/api/ha-discovery/status'],
    ['GET', '/api/spoolman/test'],
    ['GET', '/api/crm/invoices/1/html'],
    ['GET', '/api/ecommerce/orders/1'],
    ['GET', '/api/inventory/settings/vapid_private_key'],
    ['GET', '/api/inventory/settings/notify_email_pass'],
    ['GET', '/api/inventory/settings/ha_mqtt_password'],
    ['GET', '/api/inventory/settings/energy_tibber_token'],
  ];
  for (const [m, p] of adminReads) {
    it(`${m} ${p} -> admin`, () => {
      assert.equal(getRoutePermission(m, p), 'admin');
    });
  }

  it('write methods on those resources are also admin', () => {
    assert.equal(getRoutePermission('DELETE', '/api/keys/1'), 'admin');
    assert.equal(getRoutePermission('POST', '/api/users'), 'admin');
    assert.equal(getRoutePermission('DELETE', '/api/backup/2'), 'admin');
  });
});

describe('getRoutePermission — ordinary reads stay view', () => {
  const viewReads = [
    ['GET', '/api/inventory/spools'],
    ['GET', '/api/history'],
    ['GET', '/api/printers/p1/state'],
    ['GET', '/api/ecommerce/license'], // dashboard toggle, not a secret
    ['GET', '/api/notifications/log'],
    ['GET', '/api/bambu-cloud/tasks'],
    ['GET', '/api/inventory/settings'], // credentials are filtered out per key
    ['GET', '/api/inventory/settings/electricity_rate_kwh'],
    ['GET', '/api/octoprint/connection'],
    ['GET', '/api/projects'], // customer fields are removed per user
    ['GET', '/api/projects/1/details'],
  ];
  for (const [m, p] of viewReads) {
    it(`${m} ${p} -> view`, () => {
      assert.equal(getRoutePermission(m, p), 'view');
    });
  }
});

describe('getRoutePermission — fail-closed default', () => {
  it('unknown write route defaults to admin', () => {
    assert.equal(getRoutePermission('POST', '/api/some/brand/new/thing'), 'admin');
    assert.equal(getRoutePermission('DELETE', '/api/unmapped'), 'admin');
  });
  it('unknown read route defaults to view', () => {
    assert.equal(getRoutePermission('GET', '/api/some/brand/new/thing'), 'view');
  });
});

describe('inventory settings — credentials are admin-only', () => {
  it('a filament user cannot redirect stored credentials to another host', () => {
    assert.equal(getRoutePermission('POST', '/api/inventory/settings/ha_mqtt_broker'), 'admin');
    assert.equal(getRoutePermission('POST', '/api/inventory/settings/notify_email_host'), 'admin');
    assert.equal(getRoutePermission('POST', '/api/inventory/settings/low_stock_threshold'), 'filament');
  });
  it('the settings list drops credentials for non-admins only', () => {
    const all = { electricity_rate_kwh: '1.2', vapid_public_key: 'pub', vapid_private_key: 's', notify_email_pass: 's', ha_mqtt_password: 's', energy_tibber_token: 's' };
    assert.deepEqual(filterSettingsForUser(all, false), { electricity_rate_kwh: '1.2', vapid_public_key: 'pub' });
    assert.deepEqual(filterSettingsForUser(all, true), all);
  });
});

describe('API docs match enforcement', () => {
  it('every read documented as admin is enforced as admin', () => {
    const adminReads = _getApiDocs().endpoints.filter(e => e.method === 'GET' && e.permission === 'admin');
    assert.ok(adminReads.length > 30);
    const leaks = adminReads
      .map(e => e.path.split('?')[0].replace(/:\w+/g, '1'))
      .filter(p => getRoutePermission('GET', p) !== 'admin');
    assert.deepEqual(leaks, []);
  });
});

describe('redaction for non-admins', () => {
  it('projects lose customer, client and share fields', () => {
    const p = { id: 1, name: 'Order', customer_name: 'K', customer_email: 'k@example.test', customer_phone: '1', client_name: 'K', share_token: 't', share_enabled: 1, invoices: [{ total: 1 }] };
    assert.deepEqual(redactProject(p, false), { id: 1, name: 'Order', invoices: [] });
    assert.deepEqual(redactProject(p, true), p);
  });
  it('cloud tasks keep only what the panels read', () => {
    const t = { id: 9, title: 'A', cover: 'c', deviceId: 'serial', deviceName: 'X' };
    assert.deepEqual(redactCloudTask(t, false), { title: 'A', cover: 'c' });
    assert.deepEqual(redactCloudTask(t, true), t);
  });
});
