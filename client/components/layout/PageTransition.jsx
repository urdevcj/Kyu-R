import { useReducedMotion } from "../../hooks/useReducedMotion";

const TRANSITION_LAYOUTS = new Set(["main", "admin", "auth"]);

export default function PageTransition({ children, layout = "main", routeKey }) {
  const prefersReducedMotion = useReducedMotion();

  if (!TRANSITION_LAYOUTS.has(layout) || prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <div
      key={routeKey}
      className="kyu-page-transition"
      data-transition-layout={layout}
    >
      {children}
    </div>
  );
}
