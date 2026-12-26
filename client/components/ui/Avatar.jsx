import { useState } from "react";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";
import { useAuthStore } from "@/store";

const FALLBACK_COLORS = [
  "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]",
  "bg-[var(--kyu-purple)] text-white",
  "bg-[var(--kyu-blue-soft)] text-[var(--kyu-blue)]",
  "bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]",
  "bg-[var(--color-bg-muted)] text-[var(--kyu-ink)]",
];

const sizeStyles = {
  xs: "h-6 w-6 text-[0.625rem]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
  "2xl": "h-24 w-24 text-3xl",
};

const statusSizeStyles = {
  xs: "h-1.5 w-1.5 border",
  sm: "h-2 w-2 border",
  md: "h-2.5 w-2.5 border-2",
  lg: "h-3 w-3 border-2",
  xl: "h-3.5 w-3.5 border-2",
  "2xl": "h-4 w-4 border-[0.1875rem]",
};

const statusColors = {
  online: "bg-[var(--kyu-success)]",
  offline: "bg-[var(--kyu-border-strong)]",
  disconnected: "bg-[var(--kyu-error)]",
  reconnecting: "bg-[var(--kyu-warning)] motion-safe:animate-pulse",
};

const getFallbackColor = (name = "") => {
  const code = name.trim().charCodeAt(0) || 0;
  return FALLBACK_COLORS[code % FALLBACK_COLORS.length];
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Avatar = ({
  googlePhotoUrl,
  isDeletedAccount = false,
  isCurrentUser = false,
  userId,
  name = "",
  size = "md",
  status,
  shape = "circle",
  className,
  imgClassName,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const currentGooglePhotoUrl = useAuthStore((state) => state.googlePhotoUrl);
  const belongsToCurrentUser = isCurrentUser || Boolean(userId && currentUser?.uid === userId);
  const fallbackGooglePhoto = googlePhotoUrl || (belongsToCurrentUser ? currentGooglePhotoUrl : null);
  const [failedPhotoUrl, setFailedPhotoUrl] = useState(null);
  const imageSrc = !isDeletedAccount && fallbackGooglePhoto && fallbackGooglePhoto !== failedPhotoUrl
    ? fallbackGooglePhoto
    : null;
  const initials = getInitials(name);
  const fallbackColor = getFallbackColor(name);
  const safeSize = sizeStyles[size] ? size : "md";
  const safeStatusSize = statusSizeStyles[safeSize];

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden",
        "border border-black/[0.04] shadow-sm ring-2 ring-[var(--kyu-card)]",
        shape === "circle" ? "rounded-full" : "rounded-xl",
        !imageSrc && !isDeletedAccount && fallbackColor,
        isDeletedAccount && "bg-[var(--color-bg-muted)] text-[var(--kyu-error)]",
        sizeStyles[safeSize],
        className
      )}
      aria-label={isDeletedAccount ? "Deleted Account" : name || "User avatar"}
      role="img"
    >
      {isDeletedAccount ? (
        <KyuIcon name="error" className="h-1/2 w-1/2" />
      ) : imageSrc ? (
        <img
          src={imageSrc}
          alt={name || "User avatar"}
          referrerPolicy="no-referrer"
          onError={() => setFailedPhotoUrl(fallbackGooglePhoto)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <span aria-hidden="true" className="font-extrabold tracking-wide leading-none">
          {initials}
        </span>
      )}

      {status && statusColors[status] && (
        <span
          aria-label={status}
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-[var(--kyu-card)]",
            safeStatusSize,
            statusColors[status]
          )}
        />
      )}
    </div>
  );
};

export default Avatar;
