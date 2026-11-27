import { useRoleGuard } from "../hooks/useRoleGuard";

export default function GameLayout({ children }) {
  const { isReady } = useRoleGuard();

  if (!isReady) return null;

  return (
    <div className="game-screen bg-[var(--color-bg)] overflow-hidden">
      {children}
    </div>
  );
}