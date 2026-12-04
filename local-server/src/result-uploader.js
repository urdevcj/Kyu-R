import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export class ResultUploader {
  #directory;
  #apiUrl;
  #active = new Set();

  constructor({ apiUrl, directory = './data/pending-results' }) {
    this.#apiUrl = apiUrl?.replace(/\\/$/, '') ?? '';
    this.#directory = path.resolve(directory);
  }

  async persist(result) {
    if (!result?.resultId) throw new Error('A stable result ID is required before queueing.');
    await mkdir(this.#directory, { recursive: true });
    const target = path.join(this.#directory, `${result.resultId}.json`);
    const temporary = `${target}.tmp`;
    await writeFile(temporary, JSON.stringify(result), { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, target);
    return target;
  }

  async flushForHost(hostId, firebaseIdToken) {
    if (!this.#apiUrl || !hostId || !firebaseIdToken) return [];
    await mkdir(this.#directory, { recursive: true });
    const files = await readdir(this.#directory);
    const saved = [];

    for (const filename of files) {
      if (!filename.endsWith('.json')) continue;
      const filepath = path.join(this.#directory, filename);
      if (this.#active.has(filepath)) continue;
      this.#active.add(filepath);
      try {
        const result = JSON.parse(await readFile(filepath, 'utf8'));
        if (result.hostId !== hostId && !result.rankings?.some(player => player.userId === hostId)) continue;
        const response = await fetch(`${this.#apiUrl}/api/lan/results`, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${firebaseIdToken}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify(result),
          signal: AbortSignal.timeout(15_000),
        });
        if (!response.ok) {
          const detail = await response.text().catch(() => '');
          throw new Error(`Result upload failed (${response.status}): ${detail.slice(0, 300)}`);
        }
        await unlink(filepath);
        saved.push(result);
      } finally {
        this.#active.delete(filepath);
      }
    }
    return saved;
  }
}
