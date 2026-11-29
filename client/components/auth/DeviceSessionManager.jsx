import { useCallback, useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/config/firebase";
import { useAuthStore } from "@/store";
import api from "@/services/api";
import {
  connectSocket,
  disconnectSocket,
} from "@/services/socket.service";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function DeviceSessionManager() {
  const user = useAuthStore((state) => state.user);
  const clear = useAuthStore((state) => state.clear);
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const forceLocalSignOut = useCallback(async () => {
    disconnectSocket();
    clear();
    await signOut(auth).catch(() => {});
  }, [clear]);

  useEffect(() => {
    if (!user) {
      setRequest(null);
      disconnectSocket();
      return undefined;
    }

    let active = true;
    let activeSocket = null;

    const handleTakeoverRequest = (payload) => {
      if (!payload?.requestId) return;
      setError("");
      setRequest(payload);
      setBusy(false);
    };

    const handleRevoked = () => {
      void forceLocalSignOut();
    };

    const handleConnectError = (connectionError) => {
      if (connectionError?.message === "SESSION_REPLACED") {
        void forceLocalSignOut();
      }
    };

    connectSocket()
      .then((socket) => {
        if (!active || !socket) return;
        activeSocket = socket;
        socket.on("session:takeover-request", handleTakeoverRequest);
        socket.on("session:revoked", handleRevoked);
        socket.on("connect_error", handleConnectError);
      })
      .catch((connectionError) => {
        if (connectionError?.message !== "SESSION_REPLACED") {
          console.error("[session] Could not establish session socket:", connectionError?.message);
        }
      });

    return () => {
      active = false;
      if (activeSocket) {
        activeSocket.off("session:takeover-request", handleTakeoverRequest);
        activeSocket.off("session:revoked", handleRevoked);
        activeSocket.off("connect_error", handleConnectError);
      }
    };
  }, [user, forceLocalSignOut]);

  useEffect(() => {
    if (!request?.expiresAt) return undefined;
    const remaining = Math.max(0, new Date(request.expiresAt).getTime() - Date.now());
    const timer = setTimeout(() => {
      setRequest(null);
      setError("The sign-in request expired. Your current session remains active.");
    }, remaining);
    return () => clearTimeout(timer);
  }, [request]);

  const respond = useCallback(async (approve) => {
    if (!request?.requestId || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api.post("/auth/session/respond", {
        requestId: request.requestId,
        approve,
      });
      setRequest(null);
      if (result?.status === "approved") {
        await forceLocalSignOut();
      }
    } catch (responseError) {
      setError(responseError?.message ?? "Could not process the sign-in request.");
      setBusy(false);
    }
  }, [request, busy, forceLocalSignOut]);

  return (
    <>
      <Modal
        open={Boolean(request)}
        title="Another device wants to sign in"
        description="A sign-in attempt was made using your Kyu-R account."
        size="md"
        dismissable={false}
        hideCloseButton
      >
        <div className="space-y-5">
          <div className="rounded-2xl bg-[var(--md-sys-color-surface-container)] p-4">
            <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              If you continue, this device will be signed out and the other device will become the only active session. If you do not recognize this attempt, keep your current session.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-sm text-[var(--md-sys-color-error)]">{error}</p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => respond(false)}
            >
              Keep using this device
            </Button>
            <Button
              type="button"
              variant="destructive"
              loading={busy}
              disabled={busy}
              onClick={() => respond(true)}
            >
              Sign out and continue
            </Button>
          </div>
        </div>
      </Modal>
      {!request && error && (
        <div className="sr-only" role="status" aria-live="polite">{error}</div>
      )}
    </>
  );
}
