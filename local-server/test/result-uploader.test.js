import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ResultUploader } from '../src/result-uploader.js';

test('persists a result and removes it only after a successful cloud upload', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'kyur-lan-results-'));
  const originalFetch = globalThis.fetch;
  try {
    const uploader = new ResultUploader({ apiUrl: 'https://api.example.test/', serverSecret: 'test-server-secret', directory });
    const result = {
      resultId: 'e6d9c7f8-1f14-4b25-a94e-b8c6d18f0d10',
      hostId: 'host-user',
      code: '123456',
      rankings: [{ userId: 'host-user' }, { userId: 'guest-user' }],
    };
    await uploader.persist(result);
    globalThis.fetch = async (url, options) => {
      assert.equal(options.method, 'POST');
      assert.equal(options.headers['x-kyu-r-lan-server-key'], 'test-server-secret');
      assert.equal(url, 'https://api.example.test/api/lan/results/server');
      return { ok: true };
    };
    const saved = await uploader.flushPending();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].resultId, result.resultId);
    assert.deepEqual(await readdir(directory), []);
  } finally {
    globalThis.fetch = originalFetch;
    await rm(directory, { recursive: true, force: true });
  }
});

test('moves permanently rejected result envelopes out of the automatic retry queue', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'kyur-lan-results-'));
  const originalFetch = globalThis.fetch;
  try {
    const uploader = new ResultUploader({ apiUrl: 'https://api.example.test', serverSecret: 'test-server-secret', directory });
    await uploader.persist({ resultId: 'e6d9c7f8-1f14-4b25-a94e-b8c6d18f0d10', hostId: 'host-user', rankings: [{ userId: 'host-user' }] });
    globalThis.fetch = async () => ({ ok: false, status: 422 });
    const saved = await uploader.flushPending();
    assert.equal(saved.length, 0);
    assert.deepEqual(await readdir(directory), ['rejected']);
    assert.deepEqual(await readdir(path.join(directory, 'rejected')), ['e6d9c7f8-1f14-4b25-a94e-b8c6d18f0d10.json']);
  } finally {
    globalThis.fetch = originalFetch;
    await rm(directory, { recursive: true, force: true });
  }
});

test('keeps pending results when the cloud upload fails', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'kyur-lan-results-'));
  const originalFetch = globalThis.fetch;
  try {
    const uploader = new ResultUploader({ apiUrl: 'https://api.example.test', serverSecret: 'test-server-secret', directory });
    await uploader.persist({
      resultId: 'e6d9c7f8-1f14-4b25-a94e-b8c6d18f0d10',
      hostId: 'host-user',
      rankings: [{ userId: 'host-user' }],
    });
    globalThis.fetch = async () => ({ ok: false, status: 503 });
    const saved = await uploader.flushPending();
    assert.equal(saved.length, 0);
    assert.deepEqual(await readdir(directory), ['e6d9c7f8-1f14-4b25-a94e-b8c6d18f0d10.json']);
  } finally {
    globalThis.fetch = originalFetch;
    await rm(directory, { recursive: true, force: true });
  }
});
