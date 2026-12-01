let activeRequests = 0;
const listeners = new Set();

function notify() {
  for (const listener of listeners) listener();
}

export function beginApiRequest() {
  activeRequests += 1;
  notify();

  let finished = false;
  return function finishApiRequest() {
    if (finished) return;
    finished = true;
    activeRequests = Math.max(0, activeRequests - 1);
    notify();
  };
}

export function getActiveApiRequestCount() {
  return activeRequests;
}

export function subscribeToApiRequests(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
