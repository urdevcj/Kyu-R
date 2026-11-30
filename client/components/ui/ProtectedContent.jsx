import { forwardRef } from "react";
import { cn } from "@/utils/cn";

/**
 * Opt-in interaction policy for content that should have a custom context menu.
 * This is a UX restriction only; it cannot prevent screenshots or direct network access.
 */
const ProtectedContent = forwardRef(function ProtectedContent({
  as: Component = "div",
  children,
  className,
  title = "Content options",
  disableSelection = false,
  disableCopy = false,
  disableShare = false,
  disableDownload = false,
  disableContextMenu = true,
  allowCopy = false,
  allowShare = false,
  allowCopyLink = false,
  protectionMessage,
  ...props
}, ref) {
  const protectCopy = disableCopy || disableSelection;
  return (
    <Component
      ref={ref}
      className={cn(
        "kyu-protected-content",
        disableSelection && "kyu-protected-content--no-select",
        className
      )}
      data-kyu-context=""
      data-context-title={title}
      data-allow-copy={allowCopy && !protectCopy ? "true" : "false"}
      data-allow-share={allowShare && !disableShare ? "true" : "false"}
      data-allow-copy-link={allowCopyLink ? "true" : "false"}
      data-protection-message={protectionMessage}
      data-disable-context-menu={disableContextMenu ? "true" : "false"}
      onCopy={protectCopy ? (event) => event.preventDefault() : props.onCopy}
      onCut={protectCopy ? (event) => event.preventDefault() : props.onCut}
      onDragStart={disableDownload ? (event) => event.preventDefault() : props.onDragStart}
      onContextMenu={disableContextMenu ? (event) => event.preventDefault() : props.onContextMenu}
      {...props}
    >
      {children}
    </Component>
  );
});

export default ProtectedContent;
