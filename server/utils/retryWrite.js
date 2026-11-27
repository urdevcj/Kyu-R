import { RETRY_MAX_ATTEMPTS, RETRY_DELAY_MS } from './constants.js';

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function retryWrite(fn) {
  let lastError;

  for (let attempt = 1; attempt <= RETRY_MAX_ATTEMPTS; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < RETRY_MAX_ATTEMPTS) {
        await wait(RETRY_DELAY_MS * attempt);
      }
    }
  }

  throw lastError;
}