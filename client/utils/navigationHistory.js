const MAX_TRACKED_ROUTES = 50;
const BLOCKED_BACK_PATHS = [
  /^\/auth\/(?:login|register|forgot-password)\/?$/,
  /^\/room\//,
];

let routeStack = [];
let routeCursor = -1;
let pendingMode = "idle";
let pendingTraversal = false;
let pendingHistoryLength = 0;
let popStateRouteStarted = false;
let popStateToken = 0;
let currentRoute = null;

const cleanPath = (value) => String(value || "").split("#")[0];

export function startNavigationHistory(router) {
  routeStack = router.asPath ? [cleanPath(router.asPath)] : [];
  routeCursor = routeStack.length ? 0 : -1;
  currentRoute = routeStack[0] ?? null;
  pendingMode = "idle";
  pendingTraversal = false;
  pendingHistoryLength = window.history.length;
  popStateRouteStarted = false;
  popStateToken = 0;

  const handlePopState = () => {
    pendingTraversal = true;
    popStateRouteStarted = false;
    pendingMode = "traverse";
    const token = ++popStateToken;

    window.setTimeout(() => {
      if (token === popStateToken && pendingTraversal && !popStateRouteStarted) {
        pendingTraversal = false;
        pendingMode = "idle";
      }
    }, 0);
  };

  const handleRouteStart = () => {
    if (pendingTraversal) {
      pendingMode = "traverse";
      popStateRouteStarted = true;
      return;
    }

    pendingHistoryLength = window.history.length;
    pendingMode = "pending";
  };

  const handleRouteComplete = (url) => {
    const nextRoute = cleanPath(url || router.asPath);
    if (!nextRoute) return;

    if (pendingMode === "traverse") {
      const matchingIndices = routeStack
        .map((route, index) => route === nextRoute ? index : -1)
        .filter((index) => index >= 0);
      if (matchingIndices.length) {
        routeCursor = matchingIndices.reduce((closest, index) =>
          Math.abs(index - routeCursor) < Math.abs(closest - routeCursor) ? index : closest
        , matchingIndices[0]);
      } else {
        routeStack = [nextRoute];
        routeCursor = 0;
      }
    } else if (pendingMode === "replace" || (pendingMode === "pending" && window.history.length <= pendingHistoryLength)) {
      if (routeCursor >= 0) routeStack[routeCursor] = nextRoute;
      else {
        routeStack = [nextRoute];
        routeCursor = 0;
      }
    } else if (currentRoute !== nextRoute) {
      routeStack = routeStack.slice(0, routeCursor + 1);
      routeStack.push(nextRoute);
      routeCursor = routeStack.length - 1;
      if (routeStack.length > MAX_TRACKED_ROUTES) {
        const excess = routeStack.length - MAX_TRACKED_ROUTES;
        routeStack = routeStack.slice(excess);
        routeCursor = Math.max(0, routeCursor - excess);
      }
    }

    currentRoute = nextRoute;
    pendingMode = "idle";
    pendingTraversal = false;
    popStateRouteStarted = false;
  };

  const handleRouteError = () => {
    pendingMode = "idle";
    pendingTraversal = false;
    popStateRouteStarted = false;
  };

  window.addEventListener("popstate", handlePopState, true);
  router.events.on("routeChangeStart", handleRouteStart);
  router.events.on("routeChangeComplete", handleRouteComplete);
  router.events.on("routeChangeError", handleRouteError);

  return () => {
    window.removeEventListener("popstate", handlePopState, true);
    router.events.off("routeChangeStart", handleRouteStart);
    router.events.off("routeChangeComplete", handleRouteComplete);
    router.events.off("routeChangeError", handleRouteError);

  };
}

export function getPreviousInAppRoute(currentPath) {
  const current = cleanPath(currentPath);
  const currentIndex = routeStack[routeCursor] === current ? routeCursor : routeStack.lastIndexOf(current);
  if (currentIndex <= 0) return null;

  const candidate = routeStack[currentIndex - 1];
  const pathname = candidate?.split("?")[0] ?? "";
  if (!candidate || candidate === current || BLOCKED_BACK_PATHS.some((pattern) => pattern.test(pathname))) {
    return null;
  }

  return candidate;
}

export function getSmartFallback(pathname) {
  const path = String(pathname || "/").split("?")[0].split("#")[0];

  if (path === "/" || path === "/dashboard") return null;
  if (path === "/admin") return "/dashboard";
  if (path.startsWith("/admin/")) return "/admin";
  if (/^\/library\/[^/]+\/?$/.test(path)) return "/library";
  if (/^\/create\/[^/]+\/?$/.test(path)) return "/create";
  if (/^\/review\/[^/]+\/?$/.test(path)) return "/profile/history";
  if (/^\/solo\/[^/]+\/?$/.test(path)) return "/library";
  if (/^\/room\/(?:create|[^/]+\/(?:lobby|results))\/?$/.test(path)) return "/dashboard";
  if (/^\/profile\/(?:settings|history|saved)\/?$/.test(path)) return "/profile";
  if (/^\/announcements\/[^/]+\/discussion\/?$/.test(path)) return "/announcements";
  if (/^\/aboutus\/(?:researchers\/[^/]+|[^/]+)\/?$/.test(path)) return "/aboutus";
  if (path === "/auth/forgot-password") return "/auth/login";
  if (["/library", "/create", "/profile", "/announcements", "/notifications", "/performance", "/leaderboard"].includes(path)) {
    return "/dashboard";
  }
  if (path === "/aboutus") return "/";
  return "/dashboard";
}
