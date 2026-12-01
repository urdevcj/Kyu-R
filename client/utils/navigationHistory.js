const MAX_TRACKED_ROUTES = 50;
const BLOCKED_BACK_PATHS = [
  /^\/auth\/(?:login|register|forgot-password)\/?$/,
  /^\/room\//,
];

let routeStack = [];
let routeCursor = -1;
let pendingMode = "push";
let pendingTraversal = false;
let currentRoute = null;

const cleanPath = (value) => String(value || "").split("#")[0];

export function startNavigationHistory(router) {
  routeStack = router.asPath ? [cleanPath(router.asPath)] : [];
  routeCursor = routeStack.length ? 0 : -1;
  currentRoute = routeStack[0] ?? null;
  pendingMode = "push";
  pendingTraversal = false;

  const originalPush = router.push;
  const originalReplace = router.replace;

  const wrappedPush = function (...args) {
    pendingTraversal = false;
    pendingMode = "push";
    return originalPush.apply(router, args);
  };
  const wrappedReplace = function (...args) {
    pendingTraversal = false;
    pendingMode = "replace";
    return originalReplace.apply(router, args);
  };

  router.push = wrappedPush;
  router.replace = wrappedReplace;

  const handlePopState = () => {
    pendingTraversal = true;
    pendingMode = "traverse";
  };

  const handleRouteStart = () => {
    if (pendingTraversal) pendingMode = "traverse";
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
    } else if (pendingMode === "replace") {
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
    pendingMode = "push";
    pendingTraversal = false;
  };

  const handleRouteError = () => {
    pendingMode = "push";
    pendingTraversal = false;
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

    if (router.push === wrappedPush) router.push = originalPush;
    if (router.replace === wrappedReplace) router.replace = originalReplace;
  };
}

export function getPreviousInAppRoute(currentPath) {
  const current = cleanPath(currentPath);
  const currentIndex = routeStack[routeCursor] === current ? routeCursor : routeStack.lastIndexOf(current);
  if (currentIndex <= 0) return null;

  for (let index = currentIndex - 1; index >= 0; index -= 1) {
    const candidate = routeStack[index];
    const pathname = candidate.split("?")[0];
    if (candidate !== current && !BLOCKED_BACK_PATHS.some((pattern) => pattern.test(pathname))) {
      return candidate;
    }
  }

  return null;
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
