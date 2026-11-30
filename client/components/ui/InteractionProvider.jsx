import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

const InteractionContext = createContext(null);
const LONG_PRESS_DELAY = 480;
const MENU_WIDTH = 224;
const RESTRICTED_NOTICE_DURATION = 2800;

function isEditableTarget(target) {
  return Boolean(target?.closest?.("input, textarea, select, [contenteditable='true'], [role='textbox'], .monaco-editor, .CodeMirror"));
}

function readTarget(target) {
  if (isEditableTarget(target)) return null;
  const optedIn = target?.closest?.("[data-kyu-context]");
  const media = target?.closest?.("img, picture, video, canvas, svg");
  const element = optedIn || media || target?.closest?.("main, [role='main']") || document.body;
  if (!element || element.closest?.("[data-disable-global-protection='true']")) return null;
  const isMedia = Boolean(media);
  return {
    element,
    rect: element.getBoundingClientRect(),
    title: element.dataset.contextTitle || (isMedia ? "Image options" : "Content options"),
    text: element.dataset.contextText || (optedIn ? element.innerText || element.textContent || "" : ""),
    copy: element.dataset.allowCopy === "true",
    share: element.dataset.allowShare === "true",
    copyLink: element.dataset.allowCopyLink === "true",
    disabledMessage: element.dataset.protectionMessage || (isMedia
      ? "Saving, copying, and sharing are disabled for this image."
      : "Copying and sharing are disabled for this content."),
  };
}

export function InteractionProvider({ children }) {
  const [menu, setMenu] = useState(null);
  const timerRef = useRef(null);
  const pointerRef = useRef(null);
  const suppressClickRef = useRef(false);

  const closeMenu = useCallback(() => setMenu(null), []);

  useEffect(() => {
    if (!menu || menu.copy || menu.copyLink || menu.share || menu.error) return undefined;
    const timeoutId = window.setTimeout(closeMenu, RESTRICTED_NOTICE_DURATION);
    return () => window.clearTimeout(timeoutId);
  }, [menu, closeMenu]);

  const openMenu = useCallback((target, x, y) => {
    const data = readTarget(target);
    if (!data) return;
    setMenu({ ...data, x, y });
  }, []);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      pointerRef.current = null;
    };

    const onContextMenu = (event) => {
      const data = readTarget(event.target);
      if (!data || data.element.dataset.disableContextMenu === "false") return;
      event.preventDefault();
      event.stopPropagation();
      openMenu(event.target, event.clientX, event.clientY);
    };

    const onCopyOrCut = (event) => {
      if (!isEditableTarget(event.target) && !event.target?.closest?.("[data-allow-global-copy='true']")) {
        event.preventDefault();
      }
    };

    const onDragStart = (event) => {
      if (event.target?.closest?.("img, picture, video, canvas") && !event.target.closest("[data-allow-global-download='true']")) {
        event.preventDefault();
      }
    };

    const onPointerDown = (event) => {
      if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
      const data = readTarget(event.target);
      if (!data || event.target.closest("input, textarea, select, button, [contenteditable='true'], [role='button']")) return;
      clearTimer();
      pointerRef.current = { target: event.target, x: event.clientX, y: event.clientY };
      timerRef.current = window.setTimeout(() => {
        const point = pointerRef.current;
        if (!point) return;
        suppressClickRef.current = true;
        openMenu(point.target, point.x, point.y);
        if (navigator.vibrate) navigator.vibrate(10);
        clearTimer();
      }, LONG_PRESS_DELAY);
    };

    const onPointerMove = (event) => {
      if (!pointerRef.current) return;
      const dx = event.clientX - pointerRef.current.x;
      const dy = event.clientY - pointerRef.current.y;
      if (Math.hypot(dx, dy) > 12) clearTimer();
    };

    const onPointerEnd = () => clearTimer();
    const onClickCapture = (event) => {
      if (!suppressClickRef.current) return;
      suppressClickRef.current = false;
      if (readTarget(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    document.documentElement.classList.add("kyu-global-protection");
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("copy", onCopyOrCut, true);
    document.addEventListener("cut", onCopyOrCut, true);
    document.addEventListener("dragstart", onDragStart, true);
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerup", onPointerEnd, { passive: true });
    document.addEventListener("pointercancel", onPointerEnd, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimer();
      document.documentElement.classList.remove("kyu-global-protection");
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("copy", onCopyOrCut, true);
      document.removeEventListener("cut", onCopyOrCut, true);
      document.removeEventListener("dragstart", onDragStart, true);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerEnd);
      document.removeEventListener("pointercancel", onPointerEnd);
      document.removeEventListener("click", onClickCapture, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [closeMenu, openMenu]);

  const actions = useMemo(() => ({
    close: closeMenu,
  }), [closeMenu]);

  const copyText = async () => {
    if (!menu?.copy || !menu.text.trim()) return;
    try {
      await navigator.clipboard.writeText(menu.text.trim());
      closeMenu();
    } catch {
      setMenu((current) => current ? { ...current, error: "Clipboard access is unavailable in this browser." } : null);
    }
  };

  const shareContent = async () => {
    if (!menu?.share) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: menu.title, text: menu.text });
        closeMenu();
      } else {
        setMenu((current) => current ? { ...current, error: "Sharing is not supported by this browser." } : null);
      }
    } catch (error) {
      if (error?.name !== "AbortError") setMenu((current) => current ? { ...current, error: "Unable to share this content." } : null);
    }
  };

  const copyLink = async () => {
    if (!menu?.copyLink) return;
    try {
      await navigator.clipboard.writeText(menu.element?.querySelector("a[href]")?.href || window.location.href);
      closeMenu();
    } catch {
      setMenu((current) => current ? { ...current, error: "Clipboard access is unavailable in this browser." } : null);
    }
  };

  return (
    <InteractionContext.Provider value={actions}>
      {children}
      {menu && typeof document !== "undefined" && createPortal(
        <>
          <button className="kyu-context-backdrop" aria-label="Close content options" onClick={closeMenu} />
          <div
            className="kyu-context-menu"
            role="menu"
            aria-label={menu.title}
            style={{ "--context-x": `${Math.max(8, Math.min(menu.x, window.innerWidth - MENU_WIDTH - 8))}px`, "--context-y": `${Math.max(8, Math.min(menu.y, window.innerHeight - 220))}px` }}
          >
            <div className="kyu-context-title">{menu.title}</div>
            {menu.copy && <button role="menuitem" onClick={copyText}><span aria-hidden="true">▢</span>Copy text</button>}
            {menu.copyLink && <button role="menuitem" onClick={copyLink}><span aria-hidden="true">↗</span>Copy link</button>}
            {menu.share && <button role="menuitem" onClick={shareContent}><span aria-hidden="true">⇧</span>Share</button>}
            {!menu.copy && !menu.copyLink && !menu.share && <p className="kyu-context-restricted">{menu.disabledMessage}</p>}
            {menu.error && <p className="kyu-context-error" role="status">{menu.error}</p>}
          </div>
        </>,
        document.body
      )}
    </InteractionContext.Provider>
  );
}

export function useInteractionMenu() {
  return useContext(InteractionContext);
}
