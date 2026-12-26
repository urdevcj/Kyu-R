import { forwardRef } from "react";
import { cn } from "@/utils/cn";

/**
 * Adds lightweight browser interaction controls to a content region.
 *
 * These controls are presentation-level deterrents only. They do not secure
 * data, replace authorization, or prevent screenshots and direct requests.
 */
const ProtectedContent = forwardRef(function ProtectedContent({
  as: Component = "div",
  children,
  className,
  title = "Content options",
  disableSelection = true,
  disableCopy = false,
  disableShare = false,
  disableDownload = false,
  disableContextMenu = true,
  allowCopy = false,
  allowShare = false,
  allowCopyLink = false,
  protectionMessage,
  onCopy,
  onCut,
  onDragStart,
  onContextMenu,
  ...props
}, ref) {
  const protectCopy = disableCopy || disableSelection;
  const canCopy = allowCopy && !protectCopy;
  const canShare = allowShare && !disableShare;

  const handleCopy = (event) => {
    if (protectCopy) {
      event.preventDefault();
      return;
    }
    onCopy?.(event);
  };

  const handleCut = (event) => {
    if (protectCopy) {
      event.preventDefault();
      return;
    }
    onCut?.(event);
  };

  const handleDragStart = (event) => {
    if (disableDownload) {
      event.preventDefault();
      return;
    }
    onDragStart?.(event);
  };

  const handleContextMenu = (event) => {
    if (disableContextMenu) {
      event.preventDefault();
      return;
    }
    onContextMenu?.(event);
  };

  return (
    <Component
      {...props}
      ref={ref}
      className={cn(
        "kyu-protected-content",
        disableSelection && "kyu-protected-content--no-select",
        className
      )}
      data-kyu-context=""
      data-context-title={title}
      data-allow-copy={canCopy ? "true" : "false"}
      data-allow-share={canShare ? "true" : "false"}
      data-allow-copy-link={allowCopyLink ? "true" : "false"}
      data-protection-message={protectionMessage}
      data-disable-context-menu={disableContextMenu ? "true" : "false"}
      onCopy={handleCopy}
      onCut={handleCut}
      onDragStart={handleDragStart}
      onContextMenu={handleContextMenu}
    >
      {children}
    </Component>
  );
});

export default ProtectedContent;
