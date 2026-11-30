import { useEffect, useMemo, useState } from "react";
import { cn } from "@/utils/cn";
import { useAuthStore } from "@/store";

// Consistent color palette for initial-based fallback avatars.
const FALLBACK_COLORS = [
  "bg-rose-500 text-white",
  "bg-orange-500 text-white",
  "bg-amber-500 text-white",
  "bg-emerald-600 text-white",
  "bg-teal-600 text-white",
  "bg-cyan-600 text-white",
  "bg-blue-600 text-white",
  "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]",
  "bg-[var(--md-sys-color-secondary)] text-[var(--md-sys-color-on-secondary)]",
  "bg-[var(--md-sys-color-tertiary)] text-[var(--md-sys-color-on-tertiary)]",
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
  online: "bg-emerald-500",
  offline: "bg-[var(--md-sys-color-outline)]",
  disconnected: "bg-red-500",
  reconnecting: "bg-amber-500 animate-pulse",
};

const getFallbackColor = (name = "") => {
  const code = name.trim().charCodeAt(0) || 0;
  return FALLBACK_COLORS[code % FALLBACK_COLORS.length];
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

async function createGravatarUrl(email) {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail || !globalThis.crypto?.subtle || typeof TextEncoder === "undefined") {
    return null;
  }

  const encodedEmail = new TextEncoder().encode(normalizedEmail);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", encodedEmail);
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `https://gravatar.com/avatar/${hash}?d=404`;
}

const GRAVATAR_REFRESH_INTERVAL_MS = 60 * 1000;
let gravatarRefreshVersion = Math.floor(Date.now() / GRAVATAR_REFRESH_INTERVAL_MS);
const gravatarRefreshSubscribers = new Set();
let gravatarRefreshTimer = null;

function publishGravatarRefresh() {
  const nextVersion = Math.floor(Date.now() / GRAVATAR_REFRESH_INTERVAL_MS);
  if (nextVersion === gravatarRefreshVersion) return;

  gravatarRefreshVersion = nextVersion;
  gravatarRefreshSubscribers.forEach((subscriber) => subscriber(nextVersion));
}

function useGravatarRefreshVersion() {
  const [version, setVersion] = useState(gravatarRefreshVersion);

  useEffect(() => {
    gravatarRefreshSubscribers.add(setVersion);

    if (!gravatarRefreshTimer) {
      gravatarRefreshTimer = setInterval(publishGravatarRefresh, GRAVATAR_REFRESH_INTERVAL_MS);
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") publishGravatarRefresh();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      gravatarRefreshSubscribers.delete(setVersion);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (gravatarRefreshSubscribers.size === 0 && gravatarRefreshTimer) {
        clearInterval(gravatarRefreshTimer);
        gravatarRefreshTimer = null;
      }
    };
  }, []);

  return version;
}

function appendGravatarRefreshToken(url, version) {
  if (!url) return null;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}refresh=${version}`;
}

const Avatar = ({
  email,
  googlePhotoUrl,
  isDeletedAccount = false,
  gravatarUrl: providedGravatarUrl,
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
  const fallbackEmail = email || (belongsToCurrentUser ? currentUser?.email : null);
  const fallbackGooglePhoto = googlePhotoUrl || (belongsToCurrentUser ? currentGooglePhotoUrl : null);
  const normalizedEmail = String(fallbackEmail ?? "").trim().toLowerCase();
  const gravatarRefreshVersion = useGravatarRefreshVersion();
  const [gravatar, setGravatar] = useState({ email: "", url: null });
  const sourceKey = [providedGravatarUrl || "", normalizedEmail, fallbackGooglePhoto || ""].join("|");
  const [failureState, setFailureState] = useState({ key: "", sources: [] });
  const failedSources = failureState.key === sourceKey ? failureState.sources : [];

  useEffect(() => {
    let cancelled = false;

    if (isDeletedAccount || !normalizedEmail) {
      setGravatar({ email: "", url: null });
      return () => {
        cancelled = true;
      };
    }

    createGravatarUrl(normalizedEmail)
      .then((url) => {
        if (!cancelled) setGravatar({ email: normalizedEmail, url });
      })
      .catch(() => {
        if (!cancelled) setGravatar({ email: normalizedEmail, url: null });
      });

    return () => {
      cancelled = true;
    };
  }, [normalizedEmail, isDeletedAccount]);

  const gravatarUrl = providedGravatarUrl || (gravatar.email === normalizedEmail ? gravatar.url : null);
  // Avatar rendering deliberately ignores database avatar_url. The database
  // value remains intact; visual fallback is Gravatar, linked Google, initials.
  const imageSources = useMemo(
    () => isDeletedAccount ? [] : [
      gravatarUrl
        ? {
            key: gravatarUrl,
            src: appendGravatarRefreshToken(gravatarUrl, gravatarRefreshVersion),
          }
        : null,
      fallbackGooglePhoto
        ? { key: fallbackGooglePhoto, src: fallbackGooglePhoto }
        : null,
    ].filter(Boolean),
    [gravatarUrl, fallbackGooglePhoto, gravatarRefreshVersion, isDeletedAccount]
  );
  const imageSource = imageSources.find((candidate) => !failedSources.includes(candidate.key));
  const imageSrc = imageSource?.src;
  const initials = getInitials(name);
  const fallbackColor = getFallbackColor(name);

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden",
        shape === "circle" ? "rounded-full" : "rounded-lg",
        !imageSrc && !isDeletedAccount && fallbackColor,
        isDeletedAccount && "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-error)]",
        sizeStyles[size],
        className
      )}
      aria-label={isDeletedAccount ? "Deleted Account" : name || "User avatar"}
      role="img"
    >
      {isDeletedAccount ? (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-1/2 w-1/2" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6m0-6-6 6" strokeLinecap="round" />
        </svg>
      ) : imageSrc ? (
        <img
          src={imageSrc}
          alt={name || "User avatar"}
          referrerPolicy="no-referrer"
          onError={() => setFailureState((previous) => {
            const sources = previous.key === sourceKey ? previous.sources : [];
            return sources.includes(imageSource.key)
              ? previous
              : { key: sourceKey, sources: [...sources, imageSource.key] };
          })}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <span aria-hidden="true" className="font-semibold leading-none">
          {initials}
        </span>
      )}

      {status && (
        <span
          aria-label={status}
          className={cn(
            "absolute bottom-0 right-0 rounded-full",
            "border-[var(--md-sys-color-surface)]",
            statusSizeStyles[size],
            statusColors[status]
          )}
        />
      )}
    </div>
  );
};

export default Avatar;
