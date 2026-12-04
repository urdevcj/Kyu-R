import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export class ResultUploader {
  #directory;
  #apiUrl;
  #serverSecret;
  #active = new Set();

  constructor({ apiUrl, serverSecret, directory = './data/pending-results' }) {
    this.#apiUrl = apiUrl?.endsWith('/') ? apiUrl.slice(0, -1) : (apiUrl ?? '');
    this.#serverSecret = serverSecret ?? '';
    this.#directory = path.resolve(directory);
  }

  async persist(result) {
    if (!result?.resultId) throw new Error('A stable result ID is required before queueing.');
    await mkdir(this.#directory, { recursive: true, mode: 0o700 });
    const target = path.join(this.#directory, `${result.resultId}.json`);
    const temporary = `${target}.tmp`;
    await writeFile(temporary, JSON.stringify(result), { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, target);
    return target;
  }

  async flushPending() {
    if (!this.#apiUrl || !this.#serverSecret) return [];
    await mkdir(this.#directory, { recursive: true, mode: 0o700 });
    const files = await readdir(this.#directory);
    const saved = [];

    for (const filename of files) {
      if (!filename.endsWith('.json')) continue;
      const filepath = path.join(this.#directory, filename);
      if (this.#active.has(filepath)) continue;
      this.#active.add(filepath);
      try {
        const result = JSON.parse(await readFile(filepath, 'utf8'));
        const response = await fetch(`${this.#apiUrl}/api/lan/results/server`, {
          method: 'POST',
          headers: {
            'x-kyu-r-lan-server-key': this.#serverSecret,
            'content-type': 'application/json',
          },
          body: JSON.stringify(result),
          signal: AbortSignal.timeout(15_000),
        });
        if (!response.ok) {
          if (response.status >= 400 && response.status < 500 && response.status !== 408 && response.status !== 425 && response.status !== 429) {
            const rejectedDirectory = path.join(this.#directory, 'rejected');
            await mkdir(rejectedDirectory, { recursive: true, mode: 0o700 });
            await rename(filepath, path.join(rejectedDirectory, filename));
          }
          continue;
        }
        await unlink(filepath);
        saved.push(result);
      } catch {
        continue;
      } finally {
        this.#active.delete(filepath);
      }
    }
    return saved;
  }
}
