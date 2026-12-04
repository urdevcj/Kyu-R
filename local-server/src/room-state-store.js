import { mkdir, open, readFile, rename, stat } from 'node:fs/promises';
import path from 'node:path';

const MAX_STATE_BYTES = 50 * 1024 * 1024;

export class RoomStateStore {
  #filePath;
  #writeQueue = Promise.resolve();

  constructor(filePath = './data/rooms.json') {
    this.#filePath = path.resolve(filePath);
  }

  async load() {
    let info;
    try {
      info = await stat(this.#filePath);
    } catch (error) {
      if (error?.code === 'ENOENT') return null;
      throw error;
    }
    if (info.size > MAX_STATE_BYTES) throw new Error('The persisted LAN room state exceeds the size limit.');
    const parsed = JSON.parse(await readFile(this.#filePath, 'utf8'));
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.rooms)) {
      throw new Error('The persisted LAN room state has an unsupported format.');
    }
    return parsed;
  }

  save(snapshot) {
    const serialized = JSON.stringify(snapshot);
    if (Buffer.byteLength(serialized) > MAX_STATE_BYTES) {
      return Promise.reject(new Error('The LAN room state exceeds the persistence size limit.'));
    }
    const write = async () => {
      const directory = path.dirname(this.#filePath);
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const temporaryPath = `${this.#filePath}.${process.pid}.tmp`;
      const handle = await open(temporaryPath, 'w', 0o600);
      try {
        await handle.writeFile(serialized, 'utf8');
        await handle.sync();
      } finally {
        await handle.close();
      }
      await rename(temporaryPath, this.#filePath);
    };
    const nextWrite = this.#writeQueue.catch(() => {}).then(write);
    this.#writeQueue = nextWrite;
    return nextWrite;
  }
}
