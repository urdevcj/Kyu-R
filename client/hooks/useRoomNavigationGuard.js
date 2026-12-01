import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useRoomStore, useGameStore, useUiStore } from "../store";
import { GAME_PHASE } from "../utils/constants";
import { emit } from "../services/socket.service";

const ROOM_ROUTE = /^\/room\/[^/]+\/(?:lobby|game)(?:[?#]|$)/;
const NAVIGATION_CANCELLED = "Kyu-R room navigation confirmation required.";

export function useRoomNavigationGuard() {
  const router = useRouter();
  const roomCode = useRoomStore((state) => state.roomCode);
  const phase = useGameStore((state) => state.phase);
  const openModal = useUiStore((state) => state.openModal);
  const closeModal = useUiStore((state) => state.closeModal);
  const modal = useUiStore((state) => state.modal);
  const pendingTargetRef = useRef(null);
  const bypassRef = useRef(false);
  const dialogOpenRef = useRef(false);
  const processingRef = useRef(false);

  const isProtectedRoomRoute = useCallback((url) => {
    const path = String(url || "").split("?")[0].split("#")[0];
    return ROOM_ROUTE.test(path) && Boolean(roomCode);
  }, [roomCode]);

  const requestNavigation = useCallback((destination) => {
    if (!destination || destination === router.asPath || phase === GAME_PHASE.FINISHED) return;
    if (dialogOpenRef.current || processingRef.current) return;

    pendingTargetRef.current = destination;
    dialogOpenRef.current = true;
    const isPlaying = /\/game(?:[?#]|$)/.test(router.asPath) && phase !== GAME_PHASE.LOBBY;

    openModal("confirm", {
      title: isPlaying ? "Leave the ongoing game?" : "Leave this room?",
      description: isPlaying
        ? "Leaving now will count as forfeiting this game. Your current progress may not be recoverable."
        : "Are you sure you want to leave this room? You can join again if the room is still available.",
      confirmLabel: isPlaying ? "Leave game" : "Leave room",
      confirmVariant: "destructive",
      onConfirm: async () => {
        if (processingRef.current) return;
        processingRef.current = true;
        const target = pendingTargetRef.current;
        try {
          emit("room:leave");
          closeModal();
          dialogOpenRef.current = false;
          pendingTargetRef.current = null;
          bypassRef.current = true;
          await router.push(target);
        } finally {
          processingRef.current = false;
          bypassRef.current = false;
        }
      },
    });
  }, [closeModal, openModal, phase, router, modal]);

  useEffect(() => {
    const handleRouteChangeStart = (url) => {
      if (bypassRef.current || phase === GAME_PHASE.FINISHED || !isProtectedRoomRoute(router.asPath)) return;
      if (!isProtectedRoomRoute(url)) {
        requestNavigation(url);
        throw new Error(NAVIGATION_CANCELLED);
      }
    };

    const handleRouteChangeError = (error) => {
      if (error?.message === NAVIGATION_CANCELLED || error === NAVIGATION_CANCELLED) return;
    };

    router.events.on("routeChangeStart", handleRouteChangeStart);
    router.events.on("routeChangeError", handleRouteChangeError);

    router.beforePopState((state) => {
      if (bypassRef.current || phase === GAME_PHASE.FINISHED || !isProtectedRoomRoute(router.asPath)) return true;
      const destination = state.as || state.url;
      if (!isProtectedRoomRoute(destination)) {
        requestNavigation(destination);
        return false;
      }
      return true;
    });

    return () => {
      router.events.off("routeChangeStart", handleRouteChangeStart);
      router.events.off("routeChangeError", handleRouteChangeError);
      router.beforePopState(() => true);
    };
  }, [isProtectedRoomRoute, requestNavigation, router, phase]);

  useEffect(() => {
    if (modal !== "confirm" && dialogOpenRef.current && !processingRef.current) {
      dialogOpenRef.current = false;
      pendingTargetRef.current = null;
    }
  }, [modal]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "Escape" || !dialogOpenRef.current) return;
      event.stopPropagation();
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, []);
}
