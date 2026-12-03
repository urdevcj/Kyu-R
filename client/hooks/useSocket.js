import { useCallback } from "react";
import {
  getSocket,
  emit,
  on,
  off,
} from "../services/socket.service";

// The application root owns the single shared Socket.IO connection.
// Page hooks only subscribe to events and send requests; they must never
// initialize or disconnect the account-wide connection.
export function useSocket() {
  const subscribe = useCallback((event, handler) => {
    on(event, handler);
    return () => off(event, handler);
  }, []);

  const send = useCallback((event, data) => emit(event, data), []);

  const getSocketInstance = useCallback(() => getSocket(), []);

  return { subscribe, send, getSocketInstance };
}
