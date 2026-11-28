import { useEffect, useRef, useCallback } from "react";
import {
  connectSocket,
  disconnectSocket,
  getSocket,
  emit,
  on,
  off,
} from "../services/socket.service";
import { useAuthStore } from "../store";

export function useSocket() {
  const { isAuthenticated } = useAuthStore();
  const isAuth = isAuthenticated();
  const connected = useRef(false);

  useEffect(() => {
    if (!isAuth) return;

    let mounted = true;

    async function connect() {
      try {
        await connectSocket();
        if (mounted) connected.current = true;
      } catch (err) {
        console.error("Socket connection failed:", err.message);
      }
    }

    connect();

    return () => {
      mounted = false;
      disconnectSocket();
      connected.current = false;
    };
  }, [isAuth]);

  const subscribe = useCallback((event, handler) => {
    on(event, handler);
    return () => off(event, handler);
  }, []);

  const send = useCallback((event, data) => {
    emit(event, data);
  }, []);

  const getSocketInstance = useCallback(() => getSocket(), []);

  return { subscribe, send, getSocketInstance };
}