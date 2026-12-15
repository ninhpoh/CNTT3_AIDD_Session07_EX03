import {after, beforeEach, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createApp} from '../server/index.js';
import {validateCancelReason} from '../shared/cancelReason.js';

function createTestDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL);
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms(id), owner TEXT NOT NULL,
      title TEXT NOT NULL, date TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL,
      cancelled_at TEXT, cancel_reason TEXT
    );
  `);
  db.prepare('INSERT INTO rooms (id, name, capacity) VALUES (?, ?, ?)').run(1, 'Phòng Sen', 6);
  db.prepare(
    'INSERT INTO bookings (id, room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(1, 1, 'Nam', 'Họp nhóm tuần', '2026-12-14', '09:00', '10:00');
  return db;
}

describe('Cancel booking reason API', () => {
  let db;
  let server;
  let baseUrl;

  beforeEach(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    db = createTestDb();
    server = createApp(db);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const {port} = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  const cancel = async (id, reason) => {
    const res = await fetch(`${baseUrl}/api/bookings/${id}/cancel`, {
      method: 'PATCH',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({reason}),
    });
    const data = await res.json();
    return {status: res.status, data};
  };

  const getBookingRow = (id) => db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);

  it('TC1 & TC5: accepts valid 5-character reason, cancels booking, and saves reason', async () => {
    const {status, data} = await cancel(1, 'Bận họp');
    // 'Bận họp' is 7 chars; let's also test exact 5 chars 'Bận r' -> use '12345' or 'Bận..'
    assert.equal(status, 200);
    assert.equal(data.ok, true);
    const row = getBookingRow(1);
    assert.ok(row.cancelled_at);
    assert.equal(row.cancel_reason, 'Bận họp');
  });

  it('TC5 exact: accepts exactly 5 real characters', async () => {
    const {status, data} = await cancel(1, 'Bận a');
    assert.equal(status, 200);
    assert.equal(data.ok, true);
    const row = getBookingRow(1);
    assert.ok(row.cancelled_at);
    assert.equal(row.cancel_reason, 'Bận a');
  });

  it('TC2: rejects empty reason and keeps booking unchanged', async () => {
    const {status, data} = await cancel(1, '');
    assert.equal(status, 400);
    assert.match(data.error, /nhập lý do/i);
    const row = getBookingRow(1);
    assert.equal(row.cancelled_at, null);
    assert.equal(row.cancel_reason, null);
  });

  it('TC3: rejects spaces-only reason (5+ spaces) and keeps booking unchanged', async () => {
    const {status, data} = await cancel(1, '     ');
    assert.equal(status, 400);
    assert.match(data.error, /nhập lý do/i);
    const row = getBookingRow(1);
    assert.equal(row.cancelled_at, null);
    assert.equal(row.cancel_reason, null);
  });

  it('TC4: rejects 4 real characters (even with surrounding spaces) and keeps booking unchanged', async () => {
    const {status, data} = await cancel(1, '  abcd  ');
    assert.equal(status, 400);
    assert.match(data.error, /5 ký tự/i);
    const row = getBookingRow(1);
    assert.equal(row.cancelled_at, null);
    assert.equal(row.cancel_reason, null);
  });

  it('TC6: accepts exactly 200 real characters', async () => {
    const reason200 = 'a'.repeat(200);
    const {status, data} = await cancel(1, reason200);
    assert.equal(status, 200);
    assert.equal(data.ok, true);
    const row = getBookingRow(1);
    assert.ok(row.cancelled_at);
    assert.equal(row.cancel_reason, reason200);
  });

  it('TC7: rejects 201 real characters and keeps booking unchanged', async () => {
    const reason201 = 'a'.repeat(201);
    const {status, data} = await cancel(1, reason201);
    assert.equal(status, 400);
    assert.match(data.error, /200 ký tự/i);
    const row = getBookingRow(1);
    assert.equal(row.cancelled_at, null);
    assert.equal(row.cancel_reason, null);
  });

  it('TC8: booking remains active and unchanged when cancel is not confirmed', async () => {
    const res = await fetch(`${baseUrl}/api/bookings?owner=Nam`);
    assert.equal(res.status, 200);
    const list = await res.json();
    assert.equal(list.length, 1);
    assert.equal(list[0].title, 'Họp nhóm tuần');
    const row = getBookingRow(1);
    assert.equal(row.cancelled_at, null);
    assert.equal(row.cancel_reason, null);
  });
});

describe('validateCancelReason unit tests', () => {
  it('rejects empty, whitespace-only, and non-string values', () => {
    for (const input of ['', '   ', '\t\n ', null, undefined, 123]) {
      const result = validateCancelReason(input);
      assert.equal(result.valid, false);
      assert.match(result.error, /nhập lý do/i);
    }
  });

  it('rejects fewer than 5 real characters even with surrounding spaces', () => {
    const result = validateCancelReason('  1234  ');
    assert.equal(result.valid, false);
    assert.match(result.error, /5 ký tự/i);
  });

  it('accepts 5 to 200 real characters and returns trimmed reason', () => {
    const exact5 = validateCancelReason('  12345  ');
    assert.deepEqual(exact5, {valid: true, reason: '12345', error: ''});

    const exact200 = validateCancelReason(`  ${'x'.repeat(200)}  `);
    assert.equal(exact200.valid, true);
    assert.equal(exact200.reason.length, 200);
  });

  it('rejects more than 200 real characters', () => {
    const result = validateCancelReason('x'.repeat(201));
    assert.equal(result.valid, false);
    assert.match(result.error, /200 ký tự/i);
  });
});
