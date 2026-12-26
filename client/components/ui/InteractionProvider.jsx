import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

const InteractionContext = createContext(null);
const LONG_PRESS_DELAY = 480;
const MENU_WIDTH = 256;
const MENU_HEIGHT = 208;
const RESTRICTED_NOTICE_DURATION = 2800;
const INTERACTIVE_TARGETS = "input, textarea, select, button, a, [contenteditable='true'], [role='button'], [role='textbox'], [role='searchbox'], [role='combobox'], summary";

function isEditableTarget(target) {
  return Boolean(target?.closest?.("input, textarea, select, [contenteditable='true'], [role='textbox'], [role='searchbox'], [role='combobox'], [role='spinbutton'], .monaco-editor, .CodeMirror"));
}

function canCopySelection(target) {
  if (
    isEditableTarget(target)
    || target?.closest?.("[data-disable-global-protection='true'], [data-allow-selection='true']")
  ) return true;

  const selection = typeof window !== "undefined" ? window.getSelection?.() : null;
  const anchor = selection?.anchorNode;
  const selectedElement = anchor?.nodeType === 1 ? anchor : anchor?.parentElement;
  if (
    isEditableTarget(selectedElement)
    || selectedElement?.closest?.("[data-disable-global-protection='true'], [data-allow-selection='true']")
  ) return true;

  return selectedElement?.closest?.("[data-kyu-context][data-allow-copy='true']") != null;
}

/**
 * Explicit ProtectedContent regions keep their own permissions. Every other
 * rendered page region inherits the app-wide deterrent unless explicitly
 * exempted with data-disable-global-protection="true".
 * DOM flags are UX configuration, never authorization credentials.
 */
function readTarget(target) {
  const source = target?.nodeType === 1 ? target : target?.parentElement;
  if (!source || isEditableTarget(source)) return null;
  if (source.closest?.("[data-disable-global-protection='true']")) return null;

  const explicitElement = source.closest?.("[data-kyu-context]");
  if (explicitElement) {
    return {
      element: explicitElement,
      title: explicitElement.dataset.contextTitle || "Content options",
      text: explicitElement.dataset.contextText ?? explicitElement.innerText ?? explicitElement.textContent ?? "",
      copy: explicitElement.dataset.allowCopy === "true",
      share: explicitElement.dataset.allowShare === "true",
      copyLink: explicitElement.dataset.allowCopyLink === "true",
      disabledMessage: explicitElement.dataset.protectionMessage || "Copying and saving are restricted for this content.",
    };
  }

  if (!document.documentElement.classList.contains("kyu-global-protection")) return null;

  const element = source.closest?.("article, main, section, [role='main'], [role='article'], figure, blockquote, [data-content-region]") || document.body;
  return {
    element,
    title: element.getAttribute?.("aria-label") || "Protected content",
    text: "",
    copy: false,
    share: false,
    copyLink: false,
    disabledMessage: "Copying and saving actions are restricted on this page.",
  };
}

function getMenuPoint(event, element) {
  const rect = element.getBoundingClientRect();
  const keyboardInvocation = event.clientX === 0 && event.clientY === 0;
  return keyboardInvocation
    ? { x: Math.min(rect.left + 16, window.innerWidth - 8), y: rect.bottom + 8 }
    : { x: event.clientX, y: event.clientY };
}

function getCurrentPermissions(menu) {
  if (!menu?.element?.isConnected) return null;
  return readTarget(menu.element);
}

function getSafeLink(element) {
  const href = element?.querySelector?.("a[href]")?.href || window.location.href;
  try {
    const url = new URL(href, window.location.href);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : window.location.href;
  } catch {
    return window.location.href;
  }
}

export function InteractionProvider({ children }) {
  const [menu, setMenu] = useState(null);
  const timerRef = useRef(null);
  const pointerRef = useRef(null);
  const suppressClickRef = useRef(null);
  const menuRef = useRef(null);
  const focusReturnRef = useRef(null);
  const menuId = useId();

  const closeMenu = useCallback(() => {
    setMenu((current) => {
      if (current?.restoreFocus && current.element?.isConnected) {
        focusReturnRef.current = current.element;
      }
      return null;
    });
  }, []);

  const openMenu = useCallback((target, x, y, restoreFocus = false) => {
    const data = readTarget(target);
    if (!data) return;
    setMenu({ ...data, x, y, restoreFocus });
  }, []);

  useEffect(() => {
    if (!menu) return undefined;
    const firstItem = menuRef.current?.querySelector("[role='menuitem']");
    if (firstItem) firstItem.focus();
    else menuRef.current?.focus();

    if (menu.copy || menu.copyLink || menu.share || menu.error) return undefined;
    const timeoutId = window.setTimeout(closeMenu, RESTRICTED_NOTICE_DURATION);
    return () => window.clearTimeout(timeoutId);
  }, [menu, closeMenu]);

  useEffect(() => {
    if (menu) return undefined;
    const target = focusReturnRef.current;
    focusReturnRef.current = null;
    if (target?.isConnected) target.focus?.({ preventScroll: true });
    return undefined;
  }, [menu]);

  useEffect(() => {
    const clearLongPress = () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      pointerRef.current = null;
    };

    const onContextMenu = (event) => {
      const data = readTarget(event.target);
      if (!data || data.element.dataset.disableContextMenu === "false") return;

      event.preventDefault();
      event.stopPropagation();
      const point = getMenuPoint(event, data.element);
      openMenu(event.target, point.x, point.y, event.clientX === 0 && event.clientY === 0);
    };

    const onPointerDown = (event) => {
      if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
      const data = readTarget(event.target);
      if (!data || event.target?.closest?.(INTERACTIVE_TARGETS)) return;

      clearLongPress();
      pointerRef.current = {
        pointerId: event.pointerId,
        target: event.target,
        element: data.element,
        x: event.clientX,
        y: event.clientY,
      };

      timerRef.current = window.setTimeout(() => {
        const point = pointerRef.current;
        if (!point) return;

        suppressClickRef.current = {
          element: point.element,
          expiresAt: Date.now() + 800,
          restoreTarget: null,
        };
        openMenu(point.target, point.x, point.y);
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate(10);
        }
        clearLongPress();
      }, LONG_PRESS_DELAY);
    };

    const onPointerMove = (event) => {
      const point = pointerRef.current;
      if (!point || event.pointerId !== point.pointerId) return;
      if (Math.hypot(event.clientX - point.x, event.clientY - point.y) > 12) clearLongPress();
    };

    const onPointerEnd = (event) => {
      if (pointerRef.current && event.pointerId !== pointerRef.current.pointerId) return;
      clearLongPress();
    };

    const onClickCapture = (event) => {
      const downloadLink = event.target?.closest?.("a[download]");
      if (
        downloadLink
        && !downloadLink.closest?.("[data-allow-global-download='true'], [data-disable-global-protection='true']")
      ) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const suppressed = suppressClickRef.current;
      if (!suppressed) return;
      suppressClickRef.current = null;
      if (Date.now() > suppressed.expiresAt) return;

      const clickedElement = readTarget(event.target)?.element;
      if (clickedElement === suppressed.element || suppressed.element.contains(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const onClipboard = (event) => {
      if (canCopySelection(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
    };

    const onDragStart = (event) => {
      const target = event.target;
      if (
        isEditableTarget(target)
        || target?.closest?.("[draggable='true'], [data-allow-drag='true'], [data-allow-global-download='true'], [data-disable-global-protection='true']")
      ) return;

      if (target?.closest?.("img, video, audio, canvas, svg, a[href]")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const onKeyDown = (event) => {
      const modifierPressed = event.ctrlKey || event.metaKey;
      const excluded = event.target?.closest?.("[data-disable-global-protection='true']");
      const key = String(event.key || "").toLowerCase();

      if (modifierPressed && !isEditableTarget(event.target) && !excluded) {
        const copyAllowed = canCopySelection(event.target);
        const restrictedShortcut = ["s", "p"].includes(key)
          || (["a", "c", "x"].includes(key) && !copyAllowed);

        if (restrictedShortcut) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
      }

      if (event.key === "Escape") {
        closeMenu();
        return;
      }

      if (!menuRef.current || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const items = Array.from(menuRef.current.querySelectorAll("[role='menuitem']"));
      if (!items.length) return;
      const currentIndex = items.indexOf(document.activeElement);
      let nextIndex = currentIndex;

      if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = items.length - 1;
      else if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % items.length;
      else nextIndex = (currentIndex - 1 + items.length) % items.length;

      event.preventDefault();
      items[nextIndex]?.focus();
    };

    const onWindowBlur = () => clearLongPress();
    const onVisibilityChange = () => {
      if (document.hidden) clearLongPress();
    };

    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("copy", onClipboard, true);
    document.addEventListener("cut", onClipboard, true);
    document.addEventListener("dragstart", onDragStart, true);
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerup", onPointerEnd, { passive: true });
    document.addEventListener("pointercancel", onPointerEnd, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);

    return () => {
      clearLongPress();
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("copy", onClipboard, true);
      document.removeEventListener("cut", onClipboard, true);
      document.removeEventListener("dragstart", onDragStart, true);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerEnd);
      document.removeEventListener("pointercancel", onPointerEnd);
      document.removeEventListener("click", onClickCapture, true);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [closeMenu, openMenu]);

  const actions = useMemo(() => ({ close: closeMenu }), [closeMenu]);

  const closeMenuFor = (element) => {
    setMenu((current) => current?.element === element ? null : current);
  };

  const reportActionError = (element, message) => {
    setMenu((current) => current?.element === element ? { ...current, error: message } : current);
  };

  const copyText = async () => {
    const activeElement = menu?.element;
    const current = getCurrentPermissions(menu);
    const text = current?.text?.trim();
    if (!current?.copy || !text) {
      closeMenuFor(activeElement);
      return;
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      closeMenuFor(activeElement);
    } catch {
      reportActionError(activeElement, "Clipboard access is unavailable in this browser.");
    }
  };

  const shareContent = async () => {
    const activeElement = menu?.element;
    const current = getCurrentPermissions(menu);
    if (!current?.share) {
      closeMenuFor(activeElement);
      return;
    }

    try {
      if (typeof navigator.share !== "function") {
        reportActionError(activeElement, "Sharing is not supported by this browser.");
        return;
      }
      await navigator.share({ title: current.title, text: current.text });
      closeMenuFor(activeElement);
    } catch (error) {
      if (error?.name !== "AbortError") reportActionError(activeElement, "Unable to share this content.");
    }
  };

  const copyLink = async () => {
    const activeElement = menu?.element;
    const current = getCurrentPermissions(menu);
    if (!current?.copyLink) {
      closeMenuFor(activeElement);
      return;
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(getSafeLink(current.element));
      closeMenuFor(activeElement);
    } catch {
      reportActionError(activeElement, "Clipboard access is unavailable in this browser.");
    }
  };

  const menuItems = [
    menu?.copy ? { key: "copy", label: "Copy text", icon: "Aa", action: copyText } : null,
    menu?.copyLink ? { key: "link", label: "Copy link", icon: "↗", action: copyLink } : null,
    menu?.share ? { key: "share", label: "Share", icon: "↗", action: shareContent } : null,
  ].filter(Boolean);

  return (
    <InteractionContext.Provider value={actions}>
      {children}
      {menu && typeof document !== "undefined" && createPortal(
        <>
          <button
            className="kyu-context-backdrop"
            type="button"
            aria-label="Close content options"
            onClick={closeMenu}
          />
          <div
            ref={menuRef}
            id={menuId}
            className="kyu-context-menu"
            role={menuItems.length > 0 ? "menu" : "status"}
            aria-label={menu.title}
            tabIndex={-1}
            style={{
              "--context-x": `${Math.max(8, Math.min(menu.x, window.innerWidth - MENU_WIDTH - 8))}px`,
              "--context-y": `${Math.max(8, Math.min(menu.y, window.innerHeight - MENU_HEIGHT - 8))}px`,
            }}
          >
            <div className="kyu-context-heading">
              <span className="kyu-context-eyebrow">CONTENT OPTIONS</span>
              <span className="kyu-context-title">{menu.title}</span>
            </div>

            {menuItems.length > 0 ? (
              <div className="kyu-context-actions">
                {menuItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    role="menuitem"
                    className="kyu-context-action"
                    onClick={item.action}
                  >
                    <span className="kyu-context-action-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    <span className="kyu-context-action-arrow" aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="kyu-context-restricted">{menu.disabledMessage}</p>
            )}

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
