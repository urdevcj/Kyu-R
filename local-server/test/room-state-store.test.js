import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { RoomStateStore } from '../src/room-state-store.js';

test('atomically saves and reloads room snapshots', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'kyur-lan-state-'));
  try {
    const filePath = path.join(directory, 'rooms.json');
    const store = new RoomStateStore(filePath);
    assert.equal(await store.load(), null);
    const snapshot = { version: 1, savedAt: Date.now(), rooms: [{ code: '123456', status: 'waiting' }] };
    await store.save(snapshot);
    assert.deepEqual(await store.load(), snapshot);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('rejects snapshots with unsupported versions', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'kyur-lan-state-'));
  try {
    const filePath = path.join(directory, 'rooms.json');
    const store = new RoomStateStore(filePath);
    const { writeFile } = await import('node:fs/promises');
    await writeFile(filePath, JSON.stringify({ version: 99, rooms: [] }));
    await assert.rejects(store.load(), /unsupported format/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
